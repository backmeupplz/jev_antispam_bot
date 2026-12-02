import { type Api, Bot, type Context, GrammyError, HttpError } from "grammy";
import { AUDIT_CHAT_ID, type DeletionAudit } from "./audit-outbox";
import { auditSnapshot, renderAuditReport } from "./audit-report";
import { AlbumLinks } from "./album";
import { AdminCache, FloodWaitError } from "./admin-cache";
import { CampaignLedger, campaignPost, campaignText } from "./campaign";
import { DeleteRightsChecks, deleteMessages } from "./deletion";
import { DeleteRetryQueue, prepareIntent, transientIntentFailure, type RetryOutcome } from "./delete-retry";
import { deletionMessageIds, MessageHistory } from "./history";
import { toModerationMessage } from "./message";
import { EnrichmentBudget, TelegramPreviewCache, type PageRequest } from "./telegram-preview";
import { PROFILE_TEXT_LIMIT, SenderProfileCache, personalChannelLocator } from "./profile";
import { publicChannelUrl } from "./personal-posts";
import { botSummon, carriesLink, moneyBait, oddJobOpener, PATTERN_MIN_SCORE, patternMinScore, promoPattern, vpnEndorsement, vpnShill } from "./promo-patterns";
import { BaitActors } from "./money-bait";
import { guestBotCaller, GuestReplyLinks } from "./guest-bot";
import { KnownSpam } from "./known-spam";
import { profileChannelFunnel } from "./profile-funnel";
import { ClassifierRequestError, CONTEXT_LINK_THRESHOLD, type JevSpamClassifier, type SpamAssessment } from "./spam";
import { classifyWithRetries, retryableClassification } from "./classifier-resilience";
import { cacheEligible, cacheFingerprint, confirmedSpam, type SpamCache } from "./spam-cache";
import { escalatedScore, MemoryRepeatStore, REPEAT_MIN_SCORE, repeatKey, RepeatSnapshots, type RepeatCopy, type RepeatStore } from "./repeat-sends";
import type { StatsRecorder } from "./stats";
import type { TrainingCapture } from "./training-capture";
import { telegramErrorReason } from "./telegram-errors";
import type { InlineKeyboardMarkup } from "grammy/types";
import { html, keyboard, type promos } from "./promo";

export function registerBotHandlers(bot: Bot, {
  classifier,
  shadowClassifier,
  trainingCapture,
  deletionAudit,
  model,
  stats,
  logger = console,
  previewRequest,
  spamCache,
  spamThreshold = 0.81,
  repeats = new MemoryRepeatStore(),
  promo,
  isNewChat = async () => false,
  deleteRetries = new DeleteRetryQueue({ logger }),
  intentRetry,
  classifyRetry,
}: {
  classifier: Pick<JevSpamClassifier, "classify">;
  shadowClassifier?: Pick<JevSpamClassifier, "classify">;
  trainingCapture?: TrainingCapture;
  deletionAudit?: DeletionAudit;
  model: string;
  stats: StatsRecorder;
  logger?: Pick<Console, "info" | "error">;
  previewRequest?: PageRequest;
  spamCache?: SpamCache;
  spamThreshold?: number;
  repeats?: RepeatStore;
  // Prime Radiant's reply promos (src/promo.ts): private /start and /status replies only
  promo?: ReturnType<typeof promos>;
  isNewChat?: (chatId: number) => Promise<boolean>;
  // Confirmed deletions whose audit intent could not be written yet (#277).
  deleteRetries?: DeleteRetryQueue;
  // The inline intent retry's clock (prepareIntent's defaults: real time); tests drive it by hand.
  intentRetry?: Parameters<typeof prepareIntent>[4];
  // Waits between classification tries (#625; classifyWithRetries' defaults: real time); tests shorten them.
  classifyRetry?: Omit<NonNullable<Parameters<typeof classifyWithRetries>[1]>, "onRetry">;
}): void {
  const admins = new AdminCache();
  const history = new MessageHistory();
  const campaigns = new CampaignLedger();
  const baitActors = new BaitActors();
  // #634: actors whose bot-summon opener was confirmed in a chat; their next link or handle in the window goes too.
  const summonActors = new BaitActors();
  // #1028: actors whose VPN search shill was confirmed in a chat; every endorsement of theirs in the window goes too.
  const vpnShillActors = new BaitActors();
  // #1219: texts the model confirmed as spam on their own lately; the same text from any actor in any chat goes too.
  const knownSpam = new KnownSpam();
  // #668: what Jev deleted lately, so a (guest) bot's reply to it or for its actor goes too, and bot replies kept meanwhile.
  const guestReplies = new GuestReplyLinks();
  // #1096: album items Jev kept, and albums whose captioned item it deleted, so the album's other items go too.
  const albums = new AlbumLinks();
  const deleteRights = new DeleteRightsChecks();
  const profiles = new SenderProfileCache();
  const destinations = new TelegramPreviewCache({ request: previewRequest });
  const repeatSnapshots = new RepeatSnapshots();
  if (deletionAudit) deleteRetries.start();
  // Built here, not in the update handler, so a queued entry holds only its own report.
  const queueDeletion = (chatId: number, messageId: number, report: string | string[], source: "cache" | "jev") =>
    deleteRetries.add(chatId, messageId, () => retryDeletion(chatId, messageId, report, source));

  bot.use(async (ctx, next) => {
    // Exclude the sink before stats, enrichment, history, capture and commands.
    if (ctx.chat?.id === AUDIT_CHAT_ID) return;
    if (ctx.chat) stats.observeChat({ chatId: ctx.chat.id, chatType: ctx.chat.type });
    await next();
  });

  bot.on(
    ["message", "edited_message"],
    async (ctx, next) => {
      const skip = async (reason: string): Promise<void> => {
        // An edit that is no longer moderated (e.g. its caption was removed) is no longer a copy.
        if ("edited_message" in ctx.update && (ctx.chat.type === "group" || ctx.chat.type === "supergroup")) {
          await repeats.forget(ctx.chat.id, ctx.msgId);
          repeatSnapshots.delete(ctx.chat.id, ctx.msgId);
        }
        logger.info(JSON.stringify({
          event: "message_skipped",
          chatId: ctx.chat.id,
          messageId: ctx.msgId,
          reason,
          decision: "keep",
          isEdited: "edited_message" in ctx.update,
        }));
        await next();
      };
      if (ctx.chat.type !== "group" && ctx.chat.type !== "supergroup") {
        await skip(ctx.chat.type === "private" ? "private_chat" : "unsupported_chat_type");
        return;
      }
      // An edit is moderated afresh under its new content; it supersedes a deletion still waiting for its intent.
      if ("edited_message" in ctx.update) {
        deleteRetries.forget(ctx.chat.id, ctx.msgId);
        guestReplies.forget(ctx.chat.id, ctx.msgId);
      }

      const message = toModerationMessage(ctx.msg);
      const mediaOnly = Boolean(message?.mediaOnly);
      // #668: a message a bot posts, in particular a Guest Mode reply "for" the member who mentioned it. Counts and kinds only
      // (no text, no identities): this is how we see whether Telegram delivers guest-bot replies to other bots at all.
      const caller = ctx.senderChat ? undefined : guestBotCaller(ctx.msg);
      const botSent = Boolean(caller) || !ctx.senderChat && Boolean(ctx.from?.is_bot) && ctx.from!.id !== bot.botInfo.id;
      const replied = "reply_to_message" in ctx.msg ? ctx.msg.reply_to_message : undefined;
      // A forum topic's messages "reply" to its creation message: no reply to anyone.
      const replyTo = replied && !("forum_topic_created" in replied && replied.forum_topic_created) ? replied.message_id : undefined;
      if (botSent) logger.info(JSON.stringify({
        event: "bot_message",
        chatId: ctx.chat.id,
        messageId: ctx.msgId,
        guestBotMessage: Boolean(caller),
        callerKind: caller ? caller.slice(0, caller.indexOf(":")) : null,
        replyToMessageId: replyTo ?? null,
        characterCount: message?.text.length ?? 0,
        embeddedLinkCount: message?.embeddedLinks.length ?? 0,
        inlineButtonCount: message?.inlineButtons?.length ?? 0,
        viaBot: "via_bot" in ctx.msg && Boolean(ctx.msg.via_bot),
        isEdited: "edited_message" in ctx.update,
      }));
      if (!message) {
        await skip("no_text_or_caption");
        return;
      }

      // sender_chat is the real actor; Telegram may attach a synthetic bot `from`.
      // Neither that synthetic user nor forward_origin proves administrator status.
      let senderId: string;
      let profileUserId: number | undefined;
      if (ctx.senderChat) {
        if (ctx.senderChat.id === ctx.chat.id && ctx.senderChat.type === ctx.chat.type) {
          await skip("anonymous_group_admin");
          return;
        }
        if (ctx.senderChat.type !== "channel") {
          await skip("unsupported_sender_chat");
          return;
        }
        let group;
        try {
          // Fetch the receiving group's current relationship, not the channel's
          // name, forward flag, or cached metadata from an older linked channel.
          group = await ctx.api.getChat(ctx.chat.id);
        } catch (error) {
          logFailure("sender_chat_check_failed", error, ctx.chat.id, ctx.msgId);
          await skip("sender_chat_metadata_failed");
          return;
        }
        if (group.id !== ctx.chat.id || group.type !== ctx.chat.type) {
          await skip("sender_chat_metadata_invalid");
          return;
        }
        if ("linked_chat_id" in group && group.linked_chat_id === ctx.senderChat.id) {
          await skip("official_linked_channel");
          return;
        }
        senderId = `chat:${ctx.senderChat.id}`;
      } else {
        if (!ctx.from) {
          await skip("missing_sender");
          return;
        }
        if (ctx.from.id === bot.botInfo.id) {
          await skip("bot_itself");
          return;
        }
        let isAdmin;
        try {
          isAdmin = await admins.isAdmin(ctx.api, ctx.chat.id, ctx.from, (outcome, reason) =>
            logger.info(JSON.stringify({ event: "admin_lookup", chatId: ctx.chat.id, messageId: ctx.msgId, outcome, ...(reason ? { reason } : {}) })));
        } catch (error) {
          // #1247: a group that hides its members refuses this lookup only while Jev is a plain member there, unable to delete.
          // The sender (in practice another bot: Telegram's admin list leaves bots out) may be an admin, so it stays unchecked.
          if (ctx.from.is_bot && telegramErrorReason(error) === "chat_admin_required") {
            await skip("admin_status_hidden");
            return;
          }
          logFailure("admin_check_failed", error, ctx.chat.id, ctx.msgId);
          await skip("admin_metadata_failed");
          return;
        }
        if (isAdmin) {
          await skip("group_admin");
          return;
        }
        senderId = `user:${ctx.from.id}`;
        // Delivered third-party bots use normal admin checks and actor history,
        // but never human-profile enrichment (including media-only eligibility).
        if (!ctx.from.is_bot) profileUserId = ctx.from.id;
      }
      // #668: a guest bot's reply to a message Jev deleted, or called by an actor whose message Jev deleted in this chat, goes without
      // the model: the scam's "chat is moving, tap this text" answer to a hijacked member's summon. Only Guest Mode messages (they
      // name their caller): other bots' replies, e.g. a helper bot answering the spam, stay with the model.
      const guestLink = caller ? guestReplies.linked(ctx.chat.id, replyTo, caller) : undefined;
      // #1096: the rest of an album whose captioned item Jev deleted goes without the model, whatever it carries.
      const album = ctx.msg.media_group_id;
      const albumLinked = album !== undefined && !caller && albums.linked(ctx.chat.id, senderId, album);
      const forced = guestLink !== undefined || albumLinked;

      const analysisStartedAt = performance.now();
      let senderProfile;
      let enrichmentComplete = true;
      if (spamCache && cacheEligible(ctx.msg) && profileUserId !== undefined) profiles.invalidate(profileUserId);
      if (profileUserId !== undefined && message.text.length <= PROFILE_TEXT_LIMIT) {
        try {
          senderProfile = await profiles.get(
            profileUserId,
            (chatId, signal) => ctx.api.getChat(
              chatId,
              signal as Parameters<typeof ctx.api.getChat>[1],
            ),
            Date.now(),
            (source, outcome) => {
              if (["unavailable", "invalid", "cached_unavailable"].includes(outcome)) enrichmentComplete = false;
              logger.info(JSON.stringify({ event: "profile_lookup", chatId: ctx.chat.id, messageId: ctx.msgId, source, outcome }));
            },
          );
        } catch (error) {
          enrichmentComplete = false;
          logFailure("profile_metadata_failed", error, ctx.chat.id, ctx.msgId);
        }
      }
      // Uncaptioned media needs actual sender-owned profile metadata, unless the
      // post carries its own URL buttons (#428): those are the author's content.
      if (mediaOnly && !senderProfile && !message.inlineButtons?.length && !forced) {
        if (album !== undefined) albums.keep(ctx.chat.id, senderId, album, { messageId: ctx.msgId, captioned: false,
          ...(deletionAudit ? { snapshot: auditSnapshot(ctx.msg, message, "edited_message" in ctx.update) } : {}) });
        await skip("media_profile_unavailable");
        return;
      }
      const enrichmentBudget = new EnrichmentBudget();
      if (!forced) try {
        const destinationPreviews = await destinations.enrich(ctx.msg, (result, source, durationMs) =>
          logger.info(JSON.stringify({ event: "telegram_preview_lookup", result, source, durationMs })), enrichmentBudget);
        if (destinationPreviews.length) message.destinationPreviews = destinationPreviews;
      } catch {
        enrichmentComplete = false;
        // Optional enrichment must never bypass otherwise eligible moderation.
        logger.info(JSON.stringify({ event: "telegram_preview_lookup", result: "unavailable" }));
      }
      // Cached profile ownership is not enough for a public-web username lookup.
      // Revalidate the numeric channel and current username before using its page.
      const locator = senderProfile && personalChannelLocator(senderProfile);
      if (senderProfile?.personalChannel && locator) {
        try {
          const currentUser = await ctx.api.getChat(profileUserId!, AbortSignal.any([enrichmentBudget.signal, AbortSignal.timeout(1500)]) as Parameters<typeof ctx.api.getChat>[1]);
          if (currentUser.type !== "private" || currentUser.id !== profileUserId
            || currentUser.personal_chat?.type !== "channel" || currentUser.personal_chat.id !== locator.id) throw new Error("Profile relationship unavailable");
          const channel = await ctx.api.getChat(locator.id, AbortSignal.any([enrichmentBudget.signal, AbortSignal.timeout(1500)]) as Parameters<typeof ctx.api.getChat>[1]);
          if (channel.type === "channel" && channel.id === locator.id && channel.username
            && publicChannelUrl(channel.username) === locator.url) {
            const posts = await destinations.personalPosts(locator, enrichmentBudget);
            if (posts.length) senderProfile = { ...senderProfile, personalChannel: { ...senderProfile.personalChannel, posts } };
          }
        } catch { /* Optional public context fails open without raw error telemetry. */ }
      }
      const moderationMessage = message;
      const recentMessages = history.recent(ctx.chat.id, senderId, Date.now(), ctx.msgId);
      logger.info(JSON.stringify({
        event: "message_analysis_started",
        chatId: ctx.chat.id,
        messageId: ctx.msgId,
        characterCount: message.text.length,
        embeddedLinkCount: message.embeddedLinks.length,
        // Counts and origin types only (#145): never button labels, URLs or the origin's name.
        inlineButtonCount: message.inlineButtons?.length ?? 0,
        isForwarded: message.isForwarded,
        forwardOriginKind: "forward_origin" in ctx.msg && ctx.msg.forward_origin ? ctx.msg.forward_origin.type : null,
        preview: message.preview?.map(({ kind, origin, sourceKind, sourceAuthor, text, embeddedLinks }) => ({
          kind, origin, sourceKind, sourceAuthor, contentAvailable: Boolean(text?.trim()),
          characterCount: text?.length ?? 0, embeddedLinkCount: embeddedLinks.length,
        })) ?? [],
        mediaOnly: Boolean(mediaOnly),
        isEdited: "edited_message" in ctx.update,
        contextMessageCount: recentMessages.length,
        senderProfilePresent: Boolean(senderProfile),
        // How far behind live chat Jev is (#613): since the message was sent, or edited.
        updateLagMs: Date.now() - ("edited_message" in ctx.update ? ctx.msg.edit_date ?? ctx.msg.date : ctx.msg.date) * 1000,
      }));

      const classifierInput = senderProfile ? { ...moderationMessage, senderProfile } : moderationMessage;
      const snapshot = deletionAudit ? auditSnapshot(ctx.msg, classifierInput, "edited_message" in ctx.update) : undefined;
      const fingerprint = spamCache ? cacheFingerprint(ctx.msg, senderId, classifierInput,
        recentMessages.length, model, spamThreshold, enrichmentComplete) : undefined;
      const cacheHit = fingerprint && !forced ? await spamCache!.lookup(fingerprint) : false;
      const context = recentMessages.map(({ text, embeddedLinks, inlineButtons, isForwarded, preview, destinationPreviews }) => ({
        text, embeddedLinks, isForwarded, ...(preview ? { preview } : {}),
        ...(inlineButtons ? { inlineButtons } : {}),
        ...(destinationPreviews ? { destinationPreviews } : {}),
      }));
      const logShadow = shadowClassifier && !forced
        ? startShadow(shadowClassifier.classify(classifierInput, context), ctx.chat.id, ctx.msgId, "edited_message" in ctx.update)
        : () => {};
      let assessment: SpamAssessment | undefined;
      let classificationFailed = false;
      let attempts = 0;
      try {
        if (!cacheHit && !forced) {
          stats.recordClassificationAttempt({ chatId: ctx.chat.id, messageId: ctx.msgId, updateId: ctx.update.update_id });
          const chatId = ctx.chat.id, messageId = ctx.msgId;
          // A timeout or transport failure is tried again before the message is kept unchecked (#625); this update keeps
          // its place meanwhile, so its sender's later updates still wait for it.
          // Counted as each try starts, so a shutdown during a wait logs only the tries that ran.
          assessment = await classifyWithRetries(() => (attempts++, classifier.classify(classifierInput, context, trainingCapture
            && ((request, answers, result) => trainingCapture.record(chatId, messageId, request, answers, result)))), {
            ...classifyRetry,
            onRetry: (failed, error, delayMs) => {
              logger.info(JSON.stringify({ event: "classification_retry", chatId, messageId, attempt: failed,
                kind: `classifier_${error.reason}`, delayMs }));
            },
          });
        }
      } catch (error) {
        classificationFailed = true;
        logAnalysisResult(ctx.chat.id, ctx.msgId, analysisStartedAt, undefined, recentMessages.length);
        // The terminal event: the message is kept unclassified after `attempts` tries.
        logFailure("classification_failed", error, ctx.chat.id, ctx.msgId, { attempts,
          outcome: error instanceof ClassifierRequestError && error.reason === "paused" ? "paused"
            : !retryableClassification(error) ? "not_retryable" : classifyRetry?.signal?.aborted ? "shutdown" : "retries_exhausted" });
        logShadow("failed");
      }
      // A cache write failure is never a classification failure.
      if (fingerprint && assessment?.model === model && confirmedSpam(assessment, spamThreshold)) {
        try { await spamCache!.seed(fingerprint); } catch (error) { logFailure("spam_cache_seed_failed", error, ctx.chat.id, ctx.msgId); }
      }
      // #1219: only a fresh model verdict on the text alone is remembered: no earlier messages of the sender, no bio or personal channel,
      // no reply or quote, no hidden links or buttons, not forwarded.
      if (assessment?.model === model && confirmedSpam(assessment, spamThreshold) && !mediaOnly && !message.isForwarded
        && !recentMessages.length && !senderProfile && !message.preview?.length && !message.embeddedLinks.length && !message.inlineButtons?.length
        && knownSpam.remember(message)) logger.info(JSON.stringify({ event: "known_spam_remembered", chatId: ctx.chat.id, messageId: ctx.msgId }));

      if (albumLinked) logger.info(JSON.stringify({
        event: "album_linked", chatId: ctx.chat.id, messageId: ctx.msgId, isEdited: "edited_message" in ctx.update, decision: "delete",
      }));
      else if (forced) logger.info(JSON.stringify({
        event: "guest_reply_linked", chatId: ctx.chat.id, messageId: ctx.msgId, link: guestLink, guestBotMessage: Boolean(caller),
        isEdited: "edited_message" in ctx.update, decision: "delete",
      }));
      else if (!classificationFailed) {
        if (assessment) logAnalysisResult(ctx.chat.id, ctx.msgId, analysisStartedAt, assessment, recentMessages.length);
        logShadow(cacheHit ? "cache_delete" : assessment!.shouldDelete ? "delete" : "keep", assessment);
      }

      // Repetition is decided by the bot, not the model: Laya scores repeated
      // copies lower because its training history only ever held kept messages.
      // Every eligible copy is recorded whatever the verdict, so model, cache and
      // campaign deletions all count towards the distinct posts.
      const post = mediaOnly || forced ? undefined : campaignPost(ctx.msg);
      const copyText = post === undefined ? undefined : campaignText(message.text);
      const campaign = copyText === undefined ? undefined : campaigns.observe(ctx.chat.id, senderId,
        { messageId: ctx.msgId, text: copyText, post: post!, postedAt: ctx.msg.date * 1000, auditSnapshot: snapshot });
      if (copyText === undefined) campaigns.forget(ctx.chat.id, senderId, ctx.msgId);
      // An edit of an already handled copy re-finds its campaign but is not a new detection.
      if (campaign?.pending.length) logger.info(JSON.stringify({
        event: "repeat_campaign_detected", chatId: ctx.chat.id, messageId: ctx.msgId,
        copyCount: campaign.size,
        modelDecision: classificationFailed ? "failed" : cacheHit ? "cache_delete" : assessment!.shouldDelete ? "delete" : "keep",
      }));

      const modelDelete = cacheHit || forced || Boolean(assessment?.shouldDelete);
      // Repeat sends (#124): the same account sending the same content again, in
      // this group or another one, raises the score. Across the gate, its earlier
      // copies in the window go too. A failed classification never counts.
      const isEdited = "edited_message" in ctx.update;
      const probability = cacheHit ? 1 : assessment?.probability;
      const key = mediaOnly || probability === undefined || !(probability >= REPEAT_MIN_SCORE) ? undefined : repeatKey(senderId, message.text);
      let copies: RepeatCopy[] = [];
      if (key) {
        copies = await repeats.record(key, { chatId: ctx.chat.id, messageId: ctx.msgId, sentAt: ctx.msg.date * 1000 }) ?? [];
        if (snapshot) repeatSnapshots.set(snapshot);
      } else if (isEdited) {
        await repeats.forget(ctx.chat.id, ctx.msgId);
        repeatSnapshots.delete(ctx.chat.id, ctx.msgId);
      }
      const effective = escalatedScore(probability ?? 0, copies.length);
      const repeatDelete = !modelDelete && copies.length > 0 && effective >= spamThreshold;
      // Ad shapes Laya keeps under the gate (#126, #142, #145, #153, #465): side-gig recruitment, first-person @…bot
      // testimonials, P2P crypto trade asks, explicit adult-content promotion, free-copy bait and investment-profit
      // testimonials, plus (#470) any comment from an account whose personal channel is a lone teaser funnel, unless the
      // model is confident it is benign.
      // #624: a vague odd-job opener goes only when the same actor's money bait was confirmed in this chat in the window.
      const pattern = modelDelete || repeatDelete || mediaOnly || probability === undefined ? undefined
        : promoPattern(message) ?? (profileChannelFunnel(message, senderProfile) ? "profile_channel_funnel" : undefined)
          ?? (baitActors.flagged(ctx.chat.id, senderId) && oddJobOpener(message) ? "odd_job_linked" : undefined)
          // #634: the ad or "the chat moved" link a confirmed bot-summon opener announced.
          ?? (summonActors.flagged(ctx.chat.id, senderId) && carriesLink(message) ? "bot_summon_linked" : undefined)
          ?? (vpnShillActors.flagged(ctx.chat.id, senderId) && vpnEndorsement(message) ? "vpn_shill_linked" : undefined)
          // #1219: the same text as spam the model confirmed on its own, from any actor in any chat; a forward is often a warning.
          ?? (!message.isForwarded && knownSpam.copies(message) ? "known_spam_copy" : undefined);
      const patternDelete = pattern !== undefined && probability! >= patternMinScore(pattern);
      if (pattern) logger.info(JSON.stringify({
        event: "promo_pattern_detected", chatId: ctx.chat.id, messageId: ctx.msgId, isEdited, pattern,
        confidence: probability, decision: patternDelete ? "pattern_delete" : "keep",
      }));
      // A copy already handled (deleted, or its delete failed) is never retried.
      const repeatCopies = modelDelete || repeatDelete || patternDelete ? copies.filter(c => !c.handled) : [];
      if (copies.length) logger.info(JSON.stringify({
        event: "repeat_send_detected", chatId: ctx.chat.id, messageId: ctx.msgId, isEdited,
        copyCount: copies.length + 1,
        otherChatCopyCount: copies.filter(c => c.chatId !== ctx.chat.id).length,
        confidence: probability,
        effectiveConfidence: Math.round(effective * 10_000) / 10_000,
        decision: cacheHit ? "cache_delete" : modelDelete ? "delete" : repeatDelete ? "repeat_delete" : patternDelete ? "pattern_delete" : "keep",
        pendingCopyCount: repeatCopies.length,
      }));

      // A copy already handled (e.g. an edit of a failed delete) is never retried.
      const campaignIds = (campaign?.pending ?? []).map(c => c.messageId);
      if (!modelDelete && !repeatDelete && !patternDelete && !campaignIds.length) {
        if (!mediaOnly && !campaign) history.remember(ctx.chat.id, senderId, { ...message, messageId: ctx.msgId, receivedAt: Date.now(), auditSnapshot: snapshot, score: probability });
        // #668: kept for now; it goes if the message it answers, or its guest-bot caller's message, is deleted in the window.
        if (album !== undefined) albums.keep(ctx.chat.id, senderId, album, { messageId: ctx.msgId, captioned: !mediaOnly, ...(snapshot ? { snapshot } : {}) });
        if (caller) guestReplies.keep(ctx.chat.id, { messageId: ctx.msgId, sender: senderId, replyTo, caller, ...(snapshot ? { snapshot } : {}) });
        await next();
        return;
      }

      // Profile-only evidence cannot prove earlier text was part of the ad.
      const linkedIds = !modelDelete ? [] : cacheHit || mediaOnly || forced ? [ctx.msgId] : deletionMessageIds(
        recentMessages,
        ctx.msgId,
        assessment!.contextProbabilities,
        CONTEXT_LINK_THRESHOLD,
      );
      const repeatIds = repeatCopies.filter(c => c.chatId === ctx.chat.id).map(c => c.messageId);
      // #624: confirmed money bait (by its pattern, the model, the cache or a repeat) also takes the actor's earlier kept odd-job
      // openers in the window that the model did not call benign, and flags the actor for later ones.
      // A forwarded copy is someone else's bait: it goes, but its forwarder (often warning the chat) is not flagged.
      // #1219: a known-spam copy flags nobody either: it may be a member's bare paste of the ad. Defensive: promoPattern names the
      // money-bait, bot-summon and VPN shapes before the copy check, so this matters only where it stops early (a reply to a request).
      const confirmed = modelDelete || repeatDelete || patternDelete && pattern !== "known_spam_copy";
      const bait = !mediaOnly && !message.isForwarded && confirmed && (pattern === "money_bait" || moneyBait(message));
      const oddJobIds = bait ? recentMessages.filter(m => (m.score ?? 0) >= PATTERN_MIN_SCORE && oddJobOpener(m)).map(m => m.messageId) : [];
      if (bait) baitActors.flag(ctx.chat.id, senderId);
      // #634: a confirmed bot-summon opener flags its actor for the ad that follows; a forwarded copy flags nobody.
      if (!mediaOnly && !message.isForwarded && confirmed && (pattern === "bot_summon" || botSummon(message))) {
        summonActors.flag(ctx.chat.id, senderId);
      }
      // #1028: a confirmed VPN search shill flags its actor for the endorsement that follows; a forwarded copy flags nobody.
      if (!mediaOnly && !message.isForwarded && confirmed && (pattern === "vpn_search_shill" || vpnShill(message))) {
        vpnShillActors.flag(ctx.chat.id, senderId);
      }
      if (oddJobIds.length) logger.info(JSON.stringify({
        event: "odd_job_linked", chatId: ctx.chat.id, messageId: ctx.msgId, isEdited, linkedMessageCount: oddJobIds.length,
      }));
      const ids = new Set([...linkedIds, ...campaignIds, ...repeatIds, ...oddJobIds, ...(repeatDelete || patternDelete ? [ctx.msgId] : [])]);
      const messageIds = [...ids].filter(id => id !== ctx.msgId).sort((a, b) => a - b).concat(ids.has(ctx.msgId) ? [ctx.msgId] : []);
      // Earlier copies in the account's other groups, oldest first per group,
      // except where the account is exempt by now (admin or that group's linked channel).
      const otherChats = new Map<number, number[]>();
      for (const c of [...repeatCopies].sort((a, b) => a.messageId - b.messageId)) {
        if (c.chatId !== ctx.chat.id) otherChats.set(c.chatId, [...otherChats.get(c.chatId) ?? [], c.messageId]);
      }
      for (const chatId of otherChats.keys()) {
        try {
          if (ctx.senderChat) {
            const other = await ctx.api.getChat(chatId);
            if (other.id === chatId && !("linked_chat_id" in other && other.linked_chat_id === ctx.senderChat.id)) continue;
          } else if (!await admins.isAdmin(ctx.api, chatId, ctx.from!, undefined, { wait: false })) continue;
          logger.info(JSON.stringify({ event: "repeat_copy_skipped", chatId, reason: "exempt_sender" }));
        } catch (error) {
          logFailure("repeat_exemption_check_failed", error, chatId);
        }
        otherChats.delete(chatId);
      }
      // The rule that widened the deletion; only the current copy can be a cache hit.
      const rule = campaignIds.some(id => !linkedIds.includes(id)) ? "repeat_campaign"
        : repeatDelete ? "repeat_send" : patternDelete ? pattern! : repeatCopies.length ? "repeat_send" : albumLinked ? "album" : forced ? "guest_bot_reply"
          : cacheHit ? "cache" : "model";
      // Freeze each message’s own profile/content before clearing history.
      const snapshots = [...recentMessages, ...(campaign?.pending ?? [])].flatMap(m => m.auditSnapshot ? [m.auditSnapshot] : [])
        .concat(snapshot ? [snapshot, ...repeatCopies.map(c => repeatSnapshots.get(c, snapshot))] : []);
      if (messageIds.length > 1) history.clear(ctx.chat.id, senderId);
      // #668: Jev decided to delete these, so a bot reply to one of them, or a guest-bot reply called by this actor, goes too: the
      // ones it kept so far go now, with their own audit snapshots, and a later one goes when it arrives.
      const deletion = [[ctx.chat.id, messageIds] as const, ...otherChats].map(([chatId, ids]) => {
        guestReplies.deleted(chatId, senderId, ids);
        const followUps = guestReplies.take(chatId, senderId, ids);
        for (const { sender, messageId, snapshot: own } of followUps) {
          if (own) snapshots.push(own);
          history.forget(chatId, sender, messageId);
        }
        // #1096: a captioned album item goes now (this one, or a kept one among these), so the actor's kept items of its album go too.
        const albumItems = albums.take(chatId, senderId, ids,
          chatId === ctx.chat.id && album !== undefined && !mediaOnly && ids.includes(ctx.msgId) ? album : undefined);
        for (const { messageId, snapshot: own } of albumItems) {
          if (own) snapshots.push(own);
          history.forget(chatId, senderId, messageId);
        }
        return [chatId, [...ids, ...followUps.map(f => f.messageId), ...albumItems.map(i => i.messageId)], followUps.length, albumItems.length] as const;
      });
      const guestFollowUpCount = deletion.reduce((n, [, , count]) => n + count, 0);
      const albumItemCount = deletion.reduce((n, [, , , count]) => n + count, 0);
      if (guestFollowUpCount) logger.info(JSON.stringify({
        event: "guest_reply_linked", chatId: ctx.chat.id, messageId: ctx.msgId, isEdited, followUpCount: guestFollowUpCount, decision: "delete",
      }));

      // Once one intent in this update is deferred, the rest are queued without waiting out the same stall.
      let auditDeferred = false;
      const deleteOne = async (chatId: number, messageId: number) => {
        let intent: string | undefined;
        if (deletionAudit) {
          const own = snapshots.find(s => s.chatId === chatId && s.messageId === messageId);
          if (!own) { logger.error(JSON.stringify({ event: "deletion_audit", outcome: "snapshot_missing" })); throw new Error("Audit snapshot unavailable"); }
          const report = renderAuditReport(own);
          const prepared = auditDeferred ? { refusal: "unavailable" as const } : await prepareIntent(deletionAudit, chatId, messageId, report, intentRetry);
          if ("refusal" in prepared) {
            // A deletion still never runs without its intent: a transient failure only defers it (#277).
            const source = cacheHit && chatId === ctx.chat.id && messageId === ctx.msgId ? "cache" : "jev";
            const deferred = transientIntentFailure(prepared.refusal) && queueDeletion(chatId, messageId, report, source);
            auditDeferred ||= deferred;
            logger.error(JSON.stringify({ event: "deletion_audit", outcome: deferred ? "intent_unavailable_delete_deferred" : "intent_unavailable_delete_skipped", reason: prepared.refusal }));
            throw new Error("Audit intent unavailable");
          }
          if (prepared.attempts > 1) logger.info(JSON.stringify({ event: "deletion_audit", outcome: "intent_prepared_after_retry", attempts: prepared.attempts }));
          intent = prepared.id;
        }
        await deleteUnderIntent(ctx.api, chatId, messageId, intent);
      };
      const handled = async (chatId: number, messageId: number) => {
        campaigns.markHandled(chatId, senderId, messageId);
        if (chatId !== ctx.chat.id) history.forget(chatId, senderId, messageId);
        repeatSnapshots.delete(chatId, messageId);
        await repeats.markHandled(chatId, messageId);
      };
      let deletedMessageCount = 0;
      for (const [chatId, chatMessageIds] of deletion) {
        deletedMessageCount += await deleteMessages(
          chatId,
          [...chatMessageIds],
          deleteOne,
          async (chatId, messageId) => {
            stats.recordDeletion({ chatId, messageId, source: cacheHit && chatId === ctx.chat.id && messageId === ctx.msgId ? "cache" : "jev" });
            await handled(chatId, messageId);
          },
          async (error, messageId) => {
            logFailure("delete_failed", error, chatId, messageId);
            await handled(chatId, messageId);
            await checkDeleteRights(ctx.api, chatId, error);
          },
        );
      }

      if (deletedMessageCount) {
        logger.info(JSON.stringify({
          event: "spam_deleted",
          chatId: ctx.chat.id,
          messageId: ctx.msgId,
          deletedMessageCount,
          attemptedMessageCount: deletion.reduce((n, [, ids]) => n + ids.length, 0),
          ...(guestFollowUpCount ? { guestReplyCount: guestFollowUpCount } : {}),
          ...(albumItemCount ? { albumItemCount } : {}),
          otherChatCount: otherChats.size,
          source: cacheHit ? "cache" : "jev",
          rule,
          signal: assessment?.strongestSignal,
          probability: assessment?.probability,
          ...(repeatDelete ? { effectiveProbability: Math.round(effective * 10_000) / 10_000 } : {}),
          model: assessment?.model ?? model,
        }));
      }
    },
  );

  // A private reply with the user's promo line or button, if their experiment arm has one
  async function privateReply(ctx: Context, text: string) {
    const d = await promo?.decide(ctx.from?.id, ctx.chat?.type, ctx.from?.language_code);
    await ctx.reply(text + html(d?.promo), {
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      reply_markup: keyboard<InlineKeyboardMarkup>(d?.promo),
    });
    await promo?.record(d);
  }

  bot.command("start", async (ctx) => {
    const text = "I delete high-confidence Telegram spam using Jev. Add me to a group as an administrator with permission to delete messages.";
    if (ctx.chat.type !== "private") {
      await ctx.reply(text);
      return;
    }
    // /start <campaign>-<variant>-<bot> from another bot's promo
    if (promo && ctx.match) await promo.arrived(ctx.from?.id, ctx.match, await isNewChat(ctx.chat.id));
    await privateReply(ctx, text);
  });

  bot.command("status", async (ctx) => {
    if (ctx.chat.type === "private") {
      await privateReply(ctx, "Online. Add me to a group as an administrator with permission to delete messages.");
      return;
    }

    const me = await ctx.api.getChatMember(ctx.chat.id, bot.botInfo.id);
    const canDelete = me.status === "administrator" && me.can_delete_messages;
    await ctx.reply(canDelete ? "Active: I can analyze and delete spam here." : "Not active: grant me administrator permission to delete messages.");
  });

  bot.on("my_chat_member", async (ctx) => {
    const member = ctx.myChatMember.new_chat_member;
    stats.observeChat({
      chatId: ctx.chat.id,
      chatType: ctx.chat.type,
      membershipActive: member.status !== "left" && member.status !== "kicked",
    });
    if (ctx.chat.type === "private" && member.status === "kicked") promo?.blocked(ctx.from?.id);
    // someone a campaign brought here adds Jev to a group: use
    if (ctx.chat.type !== "private" && (member.status === "member" || member.status === "administrator")) await promo?.used(ctx.from?.id);
    // Jev's own new status: a refusal remembered while it was a plain member no longer holds (#1247).
    if (ctx.chat.type !== "private") admins.update(ctx.chat.id, member.user.id, member.status);
    if (member.status === "left" || member.status === "kicked") return;

    const canDelete = member.status === "administrator" && member.can_delete_messages;
    await ctx.reply(
      canDelete
        ? "Jev Anti-Spam is active. I will delete only high-confidence spam."
        : "Grant me administrator permission to delete messages, then run /status.",
    );
  });

  bot.on("chat_member", async (ctx) => {
    const member = ctx.chatMember.new_chat_member;
    admins.update(ctx.chat.id, member.user.id, member.status);
  });

  /**
   * #634: a delete Telegram refuses ("message can't be deleted", "not enough rights") usually means Jev is a plain member or an
   * administrator without the delete permission. Its own rights are looked up at most once per chat a day, and a missing right is
   * logged once as `delete_rights_missing`, so a group that never granted it is visible instead of a stream of failed deletes.
   */
  async function checkDeleteRights(api: Api, chatId: number, error: unknown) {
    const reason = telegramErrorReason(error);
    if ((reason !== "message_cant_be_deleted" && reason !== "chat_admin_required") || !deleteRights.due(chatId)) return;
    try {
      const me = await api.getChatMember(chatId, bot.botInfo.id, AbortSignal.timeout(3_000) as Parameters<Api["getChatMember"]>[2]);
      const canDelete = me.status === "creator" || me.status === "administrator" && me.can_delete_messages;
      if (!canDelete) logger.error(JSON.stringify({ event: "delete_rights_missing", chatId, status: me.status }));
    } catch (lookupError) {
      // A timeout, 429, 5xx or network error is retried after 10 min; another 4xx is Telegram's answer for the day.
      const terminal = lookupError instanceof GrammyError && lookupError.error_code >= 400 && lookupError.error_code < 500
        && lookupError.error_code !== 429;
      if (!terminal) deleteRights.failed(chatId);
      logFailure("delete_rights_check_failed", lookupError, chatId);
    }
  }

  /** deleteMessage under a prepared intent (if auditing), then records the intent's outcome. */
  async function deleteUnderIntent(api: Api, chatId: number, messageId: number, intent?: string) {
    try {
      const deleted = await api.deleteMessage(chatId, messageId, AbortSignal.timeout(8_000) as Parameters<Api["deleteMessage"]>[2]);
      if (deleted !== true) throw new Error("Unconfirmed deletion");
    } catch (error) {
      if (intent) {
        try { await deletionAudit!.failed(intent, !(error instanceof GrammyError && error.error_code >= 400 && error.error_code < 500)); }
        catch { logger.error(JSON.stringify({ event: "deletion_audit", outcome: "failure_state_unavailable" })); }
      }
      throw error;
    }
    if (intent) {
      try { await deletionAudit!.confirmed(intent); }
      catch { logger.error(JSON.stringify({ event: "deletion_audit", outcome: "confirmation_state_unavailable" })); }
    }
  }

  /** One queued attempt: the same intent-then-delete rule as the update handler; content-free outcome. */
  async function retryDeletion(chatId: number, messageId: number, report: string | string[], source: "cache" | "jev"): Promise<RetryOutcome> {
    // One prepare() per queued attempt: the queue's own schedule is the retry.
    const prepared = await prepareIntent(deletionAudit!, chatId, messageId, report, { delaysMs: [] });
    if ("refusal" in prepared) {
      return { outcome: transientIntentFailure(prepared.refusal) ? "deferred" : prepared.refusal === "duplicate" ? "duplicate" : "refused", reason: prepared.refusal };
    }
    try { await deleteUnderIntent(bot.api, chatId, messageId, prepared.id); }
    catch (error) { return { outcome: "delete_failed", ...failureClass(error) }; }
    stats.recordDeletion({ chatId, messageId, source });
    return { outcome: "deleted" };
  }

  bot.catch(({ error, ctx }) => {
    logFailure("update_failed", error, ctx.chat?.id, ctx.msgId);
  });

  function logFailure(event: string, error: unknown, chatId?: number, messageId?: number, extra: Record<string, unknown> = {}): void {
    const { kind, reason } = failureClass(error);
    const retryAfter = error instanceof GrammyError ? error.parameters?.retry_after : undefined;
    logger.error(JSON.stringify({ event, kind, ...(reason ? { reason } : {}), ...(retryAfter !== undefined ? { retryAfter } : {}), chatId, messageId, ...extra }));
  }

  function failureClass(error: unknown): { kind: string; reason?: string } {
    if (error instanceof ClassifierRequestError) return { kind: `classifier_${error.reason}` };
    const kind = error instanceof GrammyError
      ? `telegram_${error.error_code}`
      : error instanceof HttpError
        ? "telegram_network"
        : error instanceof FloodWaitError
          ? "telegram_flood_wait"
          : error instanceof Error
            ? "error"
            : "unknown";
    // reason is an allowlisted class of Telegram's description, never the description itself.
    const reason = telegramErrorReason(error);
    return { kind, ...(reason ? { reason } : {}) };
  }

  // Shadow verdicts are compared offline (scripts/compare-shadow.ts) and never delete.
  function startShadow(run: Promise<SpamAssessment>, chatId: number, messageId: number, isEdited: boolean) {
    const startedAt = performance.now();
    const settled = run.then(
      (shadow) => ({ shadow, durationMs: Math.round(performance.now() - startedAt) }),
      (error: unknown) => ({ error: error instanceof ClassifierRequestError && error.reason === "timeout" ? "timeout"
        : error instanceof Error ? error.message.slice(0, 120) : "unknown", durationMs: Math.round(performance.now() - startedAt) }),
    );
    return (primary: "delete" | "keep" | "cache_delete" | "failed", primaryAssessment?: SpamAssessment) => void settled.then((result) => {
      const shadow = "shadow" in result ? result.shadow : undefined;
      logger.info(JSON.stringify({
        event: "shadow_analyzed",
        status: shadow ? "completed" : "failed",
        chatId,
        messageId,
        isEdited,
        primaryDecision: primary,
        primaryConfidence: primaryAssessment?.probability ?? null,
        primarySignals: primaryAssessment?.signals ?? null,
        decision: shadow ? (shadow.shouldDelete ? "delete" : "keep") : null,
        confidence: shadow?.probability ?? null,
        strongestSignal: shadow?.strongestSignal ?? null,
        signals: shadow?.signals ?? null,
        contextProbabilities: shadow?.contextProbabilities ?? null,
        model: shadow?.model ?? null,
        route: shadow?.route ?? null,
        truncated: shadow?.truncated ?? null,
        error: "error" in result ? result.error : null,
        durationMs: result.durationMs,
      }));
    });
  }

  function logAnalysisResult(
    chatId: number,
    messageId: number,
    startedAt: number,
    assessment?: SpamAssessment,
    contextMessageCount = 0,
  ): void {
    logger.info(JSON.stringify({
      event: "message_analyzed",
      status: assessment ? "completed" : "failed",
      chatId,
      messageId,
      decision: assessment?.shouldDelete ? "delete" : "keep",
      confidence: assessment?.probability ?? null,
      strongestSignal: assessment?.strongestSignal ?? null,
      signals: assessment?.signals ?? null,
      contextProbabilities: assessment?.contextProbabilities ?? null,
      model: assessment?.model ?? model,
      contextMessageCount,
      durationMs: Math.round(performance.now() - startedAt),
    }));
  }
}
