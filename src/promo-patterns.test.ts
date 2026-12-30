import { expect, test } from "bun:test";
import { debtAnswer, debtHelpIncident, debtQuestion, dmAnswer, dmQuestion, moneyBaitControls, moneyBaitFamily, moneyBaitReviewAds, moneyBaitReviewControls, moneyBaitReview3Ads, moneyBaitReview3Controls, moneyBaitReview4Ads, moneyBaitReview4Controls, moneyBaitReview6Ads, moneyBaitReview6Controls, moneyBaitReview10Ads, moneyBaitReview10Controls, moneyBaitReview13Ads, moneyBaitReview13Controls, moneyTroubleAds, moneyTroubleControls, moneyTroubleIncident, notOddJobs, sideGigBait, oddJobIncident, oddJobOpeners, quickMoneyIncident } from "./fixtures/money-bait";
import { botTestimonialControls, botTestimonialFloorIncident, botTestimonialIncident, botTestimonialParaphrases, sideGigControls, sideGigEuroWeeklyControls, sideGigEuroWeeklyIncident,
  sideGigEuroWeeklyParaphrases, sideGigHiddenLinkControls, sideGigHiddenLinkIncident, sideGigHiddenLinkVariants, sideGigIncident, sideGigParaphrases } from "./fixtures/promo-patterns";
import { testimonialControls, testimonialPromotions } from "./fixtures/testimonial-promotion";
import { reportedRecruitment, vagueRecruitmentControls, vagueRecruitmentVariants } from "./fixtures/vague-recruitment";
import { usdtAsk, usdtAskVariants, usdtBareAsk, usdtBareAskVariants, usdtControls } from "./fixtures/usdt-repeat";
import { cryptoTradeControls, cryptoTradeIncident, cryptoTradeParaphrases, cryptoTradeRepliedAnswers, cryptoTradeReviewAds } from "./fixtures/crypto-trade-asks";
import { directCryptoTradeControls, directCryptoTradeOffer } from "./fixtures/crypto-trade-courier";
import { cryptoCorpusAds, cryptoCorpusKeeps, cryptoCorpusKnownMatches, cryptoCorpusKnownMisses } from "./fixtures/crypto-trade-corpus";
import { corpusAds, corpusKeeps, corpusKnownMatches, corpusKnownMisses, corpusRepliedAnswers } from "./fixtures/promo-corpus";
import { adultPromoControls, adultPromoIncident, adultPromoIncidentButtons, adultPromoParaphrases, adultPromoReviewAds, lonelyBaitControls,
  lonelyBaitIncident, lonelyBaitParaphrases } from "./fixtures/adult-promo";
import { adultCorpusAds, adultCorpusKeeps, adultCorpusKnownMatches, adultCorpusKnownMisses, type AdultCorpusItem } from "./fixtures/adult-promo-corpus";
import { bookCopyArchiveAds, bookCopyArchiveControls, bookCopyArchiveIncident, bookCopyControls, bookCopyFamily, bookCopyIncident, bookCopyLongReview,
  bookCopyParaphrases, cryptoStashAds, cryptoStashControls, cryptoStashIncident } from "./fixtures/book-copy-offer";
import { bookCorpusAds, bookCorpusKeeps, bookCorpusKnownMatches, bookCorpusKnownMisses } from "./fixtures/book-copy-corpus";
import { accountGrewAds, accountGrewAnswer, accountGrewBlocked, accountGrewControls, accountGrewIncident, accountGrewRequest, profitTestimonialAnswer, profitTestimonialArrowAds, profitTestimonialControls, profitTestimonialEnglishGuardAds, profitTestimonialFamily,
  profitTestimonialFrDeControls, profitTestimonialFrDeIncidents, profitTestimonialFrDeParaphrases, profitTestimonialFrDePointerAds,
  profitTestimonialFrDePointerControls, profitTestimonialFrDeReviewAds, profitTestimonialFrDeReviewControls, profitTestimonialIncident,
  profitTestimonialParaphrases, profitTestimonialRequest, profitTestimonialReviewAds } from "./fixtures/profit-testimonial";
import { payoutTestimonialAds, payoutTestimonialControls, payoutTestimonialIncident } from "./fixtures/payout-testimonial";
import { mindsetHookAnswer, mindsetHookControls, mindsetHookIncident, mindsetHookParaphrases, mindsetHookRequest, mindsetHookReview2Ads, mindsetHookReview2Controls, mindsetHookReview4Ads, mindsetHookReview4Controls, mindsetHookReview5Ads, mindsetHookReview5Controls, mindsetHookReview6Ads, mindsetHookReview6Controls, mindsetHookReview7Ads, mindsetHookReview7Controls, mindsetHookReview8Controls, mindsetHookReview9Ads, mindsetHookReview9Controls, mindsetHookReview10Ads, mindsetHookReview10Controls, mindsetHookReview11Ads, mindsetHookReview11Controls, mindsetHookReview12Controls, mindsetHookReview13Ads, mindsetHookReview13Controls, mindsetHookReview15Ads, mindsetHookReview15Controls, mindsetHookReview16Ads, mindsetHookReview16Controls, mindsetHookReview18Ads, mindsetHookReview18Controls, mindsetHookReview19Ads, mindsetHookReview19Controls, mindsetHookReviewAds,
  mindsetHookReviewControls, mindsetHookReviewReplies } from "./fixtures/mindset-hook";
import {
  botSummonControls, botSummonFamily, botSummonIncident, cjkIncidentScores, cjkJobControls, cjkJobFamily, cjkJobIncident, cjkJobMentionFamily,
  cjkJobMentionRemarks,
} from "./fixtures/cjk-job-spam";
import {
  AI_RESALE_LENGTH, BARE_GIG_LENGTH, botSummon, carriesLink, chatMovedLure, CJK_MENTION_MIN_SCORE, COURIER_LENGTH, CREW_CITY_MAX_PAY, CREW_LENGTH, CREW_MAX_PAY, CREW_MIN_PAY, cjkJobSpam, moneyBait, oddJobOpener, PATTERN_MIN_SCORE, patternMinScore, promoPattern,
  promoText, CHANNEL_TIP_LENGTH, SEARCH_CODE_LENGTH, VPN_SHILL_LENGTH, vpnEndorsement, vpnShill,
} from "./promo-patterns";
import { vpnShillAds, vpnShillControls, vpnShillFollowUp, vpnShillFollowUps, vpnShillIncident, vpnShillPartner, vpnShillQuestion,
  vpnShillReplyAds, vpnShillReplyControls, vpnShillReplyTopics, vpnShillUntiedReply, vpnShillProductControls, vpnShillProductSources,
  vpnShillNegatedControls, vpnShillNeededAds, vpnShillResiduals, vpnShillUnnamedAds } from "./fixtures/vpn-search-shill";
import { searchCodeBaitAds, searchCodeBaitControls, searchCodeBaitIncident } from "./fixtures/search-code-bait";
import { intimateAlbumAds, intimateAlbumControls, intimateAlbumIncident } from "./fixtures/intimate-album";
import { aiResaleAds, aiResaleControls, aiResaleIncident, aiResaleRequests } from "./fixtures/ai-api-resale";
import type { ModerationMessage } from "./spam";
import { crewRecruitmentAds, crewRecruitmentControls, crewRecruitmentIncident } from "./fixtures/crew-recruitment";
import { cityBaitAds, cityBaitControls, cityBaitIncident, fastCashAds, fastCashControls, flatGigAds, flatGigControls, flatGigIncident, flatGigNoRequests, flatGigRequests, relayCrewAds, relayCrewControls, relayGigAds, relayGigControls, relayGigIncidents } from "./fixtures/relay-job-bait";
import { courierRecruitmentAds, courierRecruitmentAnswer, courierRecruitmentControls, courierRecruitmentIncident, courierRecruitmentRequest, courierRecruitmentReview2Ads, courierRecruitmentReview2Controls, courierRecruitmentReview3Ads, courierRecruitmentReview3Controls, courierRecruitmentReview4Ads, courierRecruitmentReview4Controls, courierRecruitmentReview5Controls, courierRecruitmentReview6Ads, courierRecruitmentReview6Controls, courierRecruitmentReview7Ads, courierRecruitmentReview7Controls, courierRecruitmentReview8Ads, courierRecruitmentReview8Controls, courierRecruitmentReview9Ads, courierRecruitmentReview9Controls, courierRecruitmentReviewAds, courierRecruitmentReviewControls } from "./fixtures/courier-recruitment";
import { channelTipAds, channelTipControls, channelTipDeletedSoonAds, channelTipDeletedSoonControls, channelTipIncident, channelTipLeaveAds, channelTipLeaveControls, channelTipModelAds, channelTipRequests, channelTipReview2Ads, channelTipReview2Controls, channelTipReview3Ads, channelTipReview3Controls, channelTipReview4Ads, channelTipReview4Controls, channelTipReview5Ads, channelTipReview5Controls, channelTipReview6Ads, channelTipReview6Controls, channelTipResiduals, channelTipReviewAds, channelTipReviewControls } from "./fixtures/channel-tip";
import { chatMovedControls, chatMovedFamily, chatMovedHidden, chatMovedIncident, chatMovedLink, guestSummon } from "./fixtures/chat-moved-lure";

// Best of 3 runs: a cold first call (regex compilation, JIT) or a busy CI runner can exceed a bound once,
// while backtracking is slow on every run. A warm run takes ~20 ms here (55 ms on the Easypanel build host) and
// catastrophic backtracking takes seconds; the bound sits between, with room for a runner shared with ~10x its
// cores of other work (320 ms seen).
const LINEAR_MS = 1_000;
function fastest(run: () => unknown): number {
  let best = Infinity;
  for (let i = 0; i < 3; i++) { const started = performance.now(); run(); best = Math.min(best, performance.now() - started); }
  return best;
}

const plain = (text: string, patch: Partial<ModerationMessage> = {}): ModerationMessage => ({ text, embeddedLinks: [], isForwarded: false, ...patch });
const memberReply = (source: string): Partial<ModerationMessage> => ({ preview: [{ kind: "reply", origin: "same_chat",
  sourceKind: "user", sourceAuthor: "other_author", isForwarded: false, text: source, embeddedLinks: [] }] });
const channelReply: Partial<ModerationMessage> = { preview: [{ kind: "reply", origin: "same_chat", sourceKind: "channel",
  sourceAuthor: "other_author", isForwarded: true, text: "Сегодня утром на трассе произошло ДТП с участием трёх автомобилей.", embeddedLinks: [] }] };

test("both #126 incidents match, standalone, as channel-post comments and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) {
    expect(promoPattern(plain(sideGigIncident, patch))).toBe("side_gig_offer");
    expect(promoPattern(plain(botTestimonialIncident, patch))).toBe("bot_testimonial");
  }
});

test("the #152 forwarded testimonial matches, standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(botTestimonialFloorIncident, patch))).toBe("bot_testimonial");
});

test.each(sideGigParaphrases)("held-out side-gig paraphrase matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe("side_gig_offer");
});

test("the #561 weekly-euro vacancy matches, standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(sideGigEuroWeeklyIncident, patch))).toBe("side_gig_offer");
  // "здесь" carrying the link as a hidden text link.
  for (const text of sideGigHiddenLinkVariants) expect(promoPattern(plain(text, { embeddedLinks: ["https://example.sbs/job"] }))).toBe("side_gig_offer");
  expect(promoPattern(plain(sideGigHiddenLinkIncident))).toBeUndefined();
  for (const { text, url, isForwarded } of sideGigHiddenLinkControls) expect(promoPattern(plain(text, { embeddedLinks: [url], isForwarded }))).toBeUndefined();
  // Answering a member who asked for work from home is requested.
  expect(promoPattern(plain(sideGigEuroWeeklyIncident, memberReply("Ищу работу из дома, есть варианты?")))).toBeUndefined();
});

test.each(sideGigEuroWeeklyParaphrases)("#561 paraphrase matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe("side_gig_offer");
});

test.each(sideGigEuroWeeklyControls)("#561 control never matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBeUndefined();
  expect(promoPattern(plain(text, { isForwarded: true }))).toBeUndefined();
});

test.each(botTestimonialParaphrases)("held-out bot testimonial paraphrase matches: %s", (text) => {
  expect(promoPattern(plain(text, { isForwarded: true }))).toBe("bot_testimonial");
});

test("existing synthetic @…bot testimonial fixture matches; non-bot promotions are left to the model", () => {
  const results = Object.fromEntries(testimonialPromotions.map(({ id, text }) => [id, promoPattern(plain(text)) ?? null]));
  expect(results).toEqual({ bot: "bot_testimonial", channel: null, group: null, "mini-app": null, site: null, course: null, provider: null });
});

test("controls never match: seekers, discussion, warnings, quoted reports, requests and questions", () => {
  const controls = [...sideGigControls, ...botTestimonialControls, ...testimonialControls.map((c) => c.text),
    ...vagueRecruitmentControls, ...Object.values(reportedRecruitment), ...vagueRecruitmentVariants];
  expect(controls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("a reply to another member's unrelated message is not a request", () => {
  expect(promoPattern(plain(sideGigIncident, memberReply("Сегодня отличная погода, гуляли весь день")))).toBe("side_gig_offer");
  expect(promoPattern(plain(botTestimonialIncident, memberReply("Вчера на трассе была авария, все живы")))).toBe("bot_testimonial");
  // A question or request on another topic is no invitation either.
  expect(promoPattern(plain(sideGigIncident, memberReply("Как дела у всех?")))).toBe("side_gig_offer");
  expect(promoPattern(plain(sideGigIncident, memberReply("Нужно купить хлеб")))).toBe("side_gig_offer");
  // Pay words count whole: a dress or a platform is off topic.
  expect(promoPattern(plain(sideGigIncident, memberReply("Где купить платье на выпускной?")))).toBe("side_gig_offer");
  expect(promoPattern(plain(sideGigIncident, memberReply("Какая платформа лучше для курсов?")))).toBe("side_gig_offer");
  expect(promoPattern(plain(botTestimonialIncident, memberReply("Кто знает, где тут хорошая шаурма?")))).toBe("bot_testimonial");
  expect(promoPattern(plain(botTestimonialIncident, memberReply("Ищу подработку, есть варианты?")))).toBe("bot_testimonial");
  // An external reply carries no source text and grants nothing.
  expect(promoPattern(plain(sideGigIncident, { preview: [{ kind: "external_reply", origin: "external", sourceKind: "user",
    sourceAuthor: "other_author", isForwarded: false, embeddedLinks: [] }] }))).toBe("side_gig_offer");
});

test("matching stays linear on long adversarial input", () => {
  const inputs = ["job " + "1".repeat(4092), "работа " + "1,000 ".repeat(680), "подработка " + "1 ".repeat(2040) + "в лс",
    "«".repeat(4096), '"'.repeat(4096), "прошла " + "a".repeat(4000) + " @xbot", "нужны " + "люди ".repeat(800),
    "прошла @abot ".repeat(315), "ищем " + "людей ".repeat(800), "ищет " + "а ".repeat(2040) + "работу",
    "люди ищут ".repeat(400), "подработка нужна ".repeat(240), "возьму " + "любую ".repeat(680),
    "кто " + "а ".repeat(2040) + "продать usdt", "куплю " + "usdt ".repeat(800), "куплю " + "1".repeat(4000) + " usdt",
    "who " + "x ".repeat(2040) + "sells btc", "@aaaa ".repeat(800), "куплю usdt по " + "хорошему ".repeat(400) + "курсу",
    "кто продаст usdt?" + " 1.5".repeat(1000),
    // Word-by-word gap checks: a run of digits, dots or underscores before a non-gap word stays linear (#142 round 2).
    "куплю " + "_".repeat(70) + "ж usdt", "нужен " + "_".repeat(4000) + "ж usdt, пишите", "кто продаст " + "1.".repeat(2000) + "x usdt?",
    "кто продаёт usdt? " + "напишите, кто ".repeat(280), "по " + "аааому ".repeat(580) + "курсу", "подробнее " + "@aaaa ".repeat(600),
    // Round 6: many question sentences, conditional calls, refused DMs and venues.
    "a?".repeat(2048), "кто продаёт usdt? где?".repeat(180), "куплю usdt. " + "если есть вопрос ".repeat(240) + "пишите",
    "куплю usdt, " + "в лс не ".repeat(500) + "торгую", "i buy btc " + "on the ".repeat(580) + "binance, best rates"];
  for (const text of inputs) {
    expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
  }
});

test("#561 bare domains, periodic pay and hidden links stay linear on long adversarial input", () => {
  const inputs = ["работа 800 евро еженедельно здесь " + "a.".repeat(2040), "вакансия еженедельно " + "1 евро ".repeat(580) + "здесь x.sbs",
    "работа 800 еженедельно подробнее " + "a-".repeat(2040) + ".com", "работа 800 евро в неделю здесь " + "a.b ".repeat(1020),
    "работа 800 евро еженедельно " + "ежемесячный ".repeat(340) + "здесь", "работа 800 евро в неделю " + "👉".repeat(2000),
    "работа 800 евро в неделю здесь " + ".".repeat(4000) + "a", "работа 800 евро в неделю здесь " + ". ".repeat(2000) + "a"];
  for (const text of inputs) for (const embeddedLinks of [[], ["https://example.sbs"]]) {
    expect(fastest(() => promoPattern(plain(text, { embeddedLinks })))).toBeLessThan(LINEAR_MS);
  }
}, 30_000);

test("a reply that answers another member is a requested answer, not an ad", () => {
  expect(promoPattern(plain("У нас на складе как раз нужны люди на выходные, платят от 4 тысяч в день, напиши мне в лс",
    memberReply("Ищу подработку на выходные со свободным графиком, может кто знает?")))).toBeUndefined();
  expect(promoPattern(plain("Я проходила тест в @SaveMindBot и поняла, что мне нужен отдых, рекомендую",
    memberReply("Подскажите бота с тестом на выгорание?")))).toBeUndefined();
  // A quote of another member's message is the same kind of answer.
  expect(promoPattern(plain(sideGigIncident, { preview: [{ kind: "quote", origin: "same_chat", sourceKind: "user",
    sourceAuthor: "other_author", isForwarded: false, text: "ищу работу", embeddedLinks: [] }] }))).toBeUndefined();
  // Replying to oneself, a channel post or a forum-topic root (no text) is no request.
  expect(promoPattern(plain(sideGigIncident, { preview: [{ kind: "reply", origin: "same_chat", sourceKind: "user",
    sourceAuthor: "same_author", isForwarded: false, text: "earlier", embeddedLinks: [] }] }))).toBe("side_gig_offer");
  expect(promoPattern(plain(sideGigIncident, { preview: [{ kind: "reply", origin: "same_chat", sourceKind: "user",
    sourceAuthor: "other_author", isForwarded: false, embeddedLinks: [] }] }))).toBe("side_gig_offer");
});

test("uncaptioned media and empty text never match", () => {
  expect(promoPattern(plain("", { mediaOnly: true }))).toBeUndefined();
  expect(promoPattern(plain("   "))).toBeUndefined();
});

test("normalization folds case, accents, lookalikes, emoji and o-for-zero but keeps й and line breaks", () => {
  expect(promoText("Подработка  \r\n\n  от 5000\t в день")).toBe("пoдpaбotka\not 5000 b дehь");
  expect(promoText("Зaрплaтa 5ООО₽ в ДЕНЬ 🔥 пиши!")).toBe("зapплata 5000₽ b дehь пиши!");
  expect(promoText("Райский")).toBe(promoText("райский"));
  expect(promoText("Райский")).not.toBe(promoText("раиский"));
});

test("the pinned review corpus keeps its exact outcome: no ad lost, no conversation matched", () => {
  expect(corpusAds.filter((text) => promoPattern(plain(text)) !== "side_gig_offer")).toEqual(corpusKnownMisses);
  expect(corpusKeeps.filter((text) => promoPattern(plain(text)))).toEqual(corpusKnownMatches);
});

test("an answer to an ordinary work question, with its rate and a DM offer, is a requested answer (#128)", () => {
  for (const { question, answer } of corpusRepliedAnswers) {
    expect(promoPattern(plain(answer))).toBe("side_gig_offer");
    expect(promoPattern(plain(answer, memberReply(question)))).toBeUndefined();
  }
  const answer = corpusRepliedAnswers[1]!.answer;
  // Other ways members ask about a job or its pay.
  for (const question of ["Кто-то устраивался в Магнит?", "Кто-нибудь устроился в Магнит?", "Где можно подзаработать?",
    "Сколько зарабатывают курьеры?", "Сколько курьеры получают?", "Какая там ставка?", "Кто где работает?", "Сколько там плотят?",
    "Anyone worked at the Amazon warehouse? How much do they pay?", "Where do you work?", "Кто-нибудь работает на Озоне?",
    "Кто из вас работает в Ленте?", "Работает кто-нибудь на складе?", "What's the pay like?"]) {
    expect(promoPattern(plain(answer, memberReply(question)))).toBeUndefined();
  }
  // Questions about something that works, paying for things or a schedule are off topic.
  for (const question of ["Магазин работает сегодня?", "У кого работает интернет?", "Когда смена расписания?",
    "Does the elevator work?", "Can I pay by card here?", "What should I make for dinner?"]) {
    expect(promoPattern(plain(answer, memberReply(question)))).toBe("side_gig_offer");
  }
  // The question must be another member's request: the same text not asked, or the author's own, exempts nothing.
  expect(promoPattern(plain(answer, memberReply("Работала в Ленте на выкладке")))).toBe("side_gig_offer");
  expect(promoPattern(plain(answer, { preview: [{ kind: "reply", origin: "same_chat", sourceKind: "user",
    sourceAuthor: "same_author", isForwarded: false, text: corpusRepliedAnswers[1]!.question, embeddedLinks: [] }] }))).toBe("side_gig_offer");
});

const crypto = "crypto_trade_ask";
test("#142 and #124 single-send USDT asks match, standalone, as channel-post comments and forwarded", () => {
  for (const text of [cryptoTradeIncident, usdtAsk, ...usdtAskVariants, directCryptoTradeOffer, ...cryptoTradeReviewAds]) {
    for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(text, patch))).toBe(crypto);
  }
});

test.each(cryptoTradeParaphrases)("held-out crypto trade paraphrase matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(crypto);
});

test("crypto trade controls never match: questions, market talk, goods paid in crypto, warnings, reports and doubts", () => {
  const controls = [...cryptoTradeControls, ...usdtControls, ...directCryptoTradeControls];
  expect(controls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("the #124 ask without its rate terms has no deal cue and is left to the model and the repeat rule", () => {
  expect([usdtBareAsk, ...usdtBareAskVariants].filter((text) => promoPattern(plain(text)))).toEqual([]);
});

test("a crypto trade answer to another member's trade question is a requested answer", () => {
  for (const { question, answer } of cryptoTradeRepliedAnswers) {
    expect(promoPattern(plain(answer))).toBe(crypto);
    expect(promoPattern(plain(answer, memberReply(question)))).toBeUndefined();
    // A reply to an off-topic member message or a channel post grants nothing.
    expect(promoPattern(plain(answer, memberReply("Как дела у всех?")))).toBe(crypto);
    expect(promoPattern(plain(answer, channelReply))).toBe(crypto);
  }
  expect(promoPattern(plain(cryptoTradeIncident, memberReply("Сегодня отличная погода, гуляли весь день")))).toBe(crypto);
});

test("the pinned crypto review corpus keeps its exact outcome", () => {
  expect(cryptoCorpusAds.filter((text) => promoPattern(plain(text)) !== crypto)).toEqual(cryptoCorpusKnownMisses);
  expect(cryptoCorpusKeeps.filter((text) => promoPattern(plain(text)))).toEqual(cryptoCorpusKnownMatches);
});

const adult = "adult_content_promo";
test("the #145 adult promo matches with or without its buttons, standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, { isForwarded: true, inlineButtons: adultPromoIncidentButtons }]) {
    expect(promoPattern(plain(adultPromoIncident, patch))).toBe(adult);
  }
});

test.each(adultPromoParaphrases)("held-out adult promo matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(adult);
});

test.each(adultPromoReviewAds)("adult promo found in review matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(adult);
});

test("adult promo controls never match: reports, complaints, rules, denials, health, news, jokes and look-alike words", () => {
  expect(adultPromoControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("explicit terms need a funnel, and URL buttons are one", () => {
  const bare = "XxX unlim p0rn content, new drops every night";
  expect(promoPattern(plain(bare))).toBeUndefined();
  expect(promoPattern(plain(bare, { inlineButtons: adultPromoIncidentButtons }))).toBe(adult);
  // One adult-service phrase is no adult term; two together are.
  expect(promoPattern(plain("Private rooms available, tap the button below"))).toBeUndefined();
  expect(promoPattern(plain("Private rooms · face cam · no blur — tap the button below"))).toBe(adult);
  // A quoted ad inside a moderator's reminder is not the author's offer.
  expect(promoPattern(plain("Posts like «XXX p0rn content, tap a button below» get you removed, please read the pinned message"))).toBeUndefined();
});

test("the #625 lonely-night bait matches standalone, under a channel post and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(lonelyBaitIncident, patch))).toBe(adult);
});

test.each(lonelyBaitParaphrases)("held-out lonely-night bait matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(adult);
});

test("lonely-night bait controls never match: a member's own evening, reports, jokes and posts about something else", () => {
  expect(lonelyBaitControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
  // The bait needs a pointer and a teaser or a plea, and stays short.
  expect(promoPattern(plain("Так не хочется сегодня проводить ночь одной, поможешь мне с этим?😏"))).toBeUndefined();
  expect(promoPattern(plain("Так не хочется сегодня проводить ночь одной. Смотри внимательнее пост"))).toBeUndefined();
  expect(promoPattern(plain(`${"Длинная история про мой день. ".repeat(10)}${lonelyBaitIncident}`))).toBeUndefined();
});

test("lonely-night bait matching stays fast on 4,096-character adversarial input", () => {
  for (const unit of ["ночь ", "одной ", "смотри ", "ночь одной смотри ", "night alone check ", "скучно ", "a "]) {
    const text = unit.repeat(Math.ceil(4096 / unit.length)).slice(0, 4096);
    expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
  }
});

test("the pinned adult review corpus keeps its exact outcome", () => {
  const withButtons = ([text, buttons]: AdultCorpusItem) => plain(text, buttons ? { inlineButtons: [{ kind: "url", text: "Open", url: "https://example.invalid/x" }] } : {});
  expect(adultCorpusAds.filter((item) => promoPattern(withButtons(item)) !== adult)).toEqual(adultCorpusKnownMisses);
  expect(adultCorpusKeeps.filter((item) => promoPattern(withButtons(item)))).toEqual(adultCorpusKnownMatches);
});

test("adult promo matching stays fast on 4,096-character adversarial input", () => {
  const inputs = ["p0rn ".repeat(819), "xxx ".repeat(1024), "18+ ".repeat(1024), "no blur private rooms face cam ".repeat(136),
    "someone ".repeat(512), "tap the ".repeat(512), "@a_bot ".repeat(585), "запрещено ".repeat(409), "porn, join ".repeat(373),
    "porn 👇 ".repeat(586), "порно в лс ".repeat(373), "dm me porn ".repeat(373), "porn — join — ".repeat(293),
    "stop sending me me me ".repeat(187), "порно хватит слать " + "это ".repeat(1100), "не шлите мне мне ".repeat(241), "бот @a_bot в ".repeat(316),
    "zz " + ("guys" + ",".repeat(300)).repeat(3) + "porn bot @x_bot in the comments", "zz " + ("ребят" + ".".repeat(300)).repeat(3) + "в комментах порно бот @x_bot"].map((text) => text.slice(0, 4096));
  // Every input with and without buttons: without them the content-call, DM-call and arrow funnels run too.
  for (const [i, text] of inputs.flatMap((text) => [text, text]).entries()) {
    expect(fastest(() => promoPattern(plain(text, i % 2 ? {} : { inlineButtons: adultPromoIncidentButtons })))).toBeLessThan(LINEAR_MS);
  }
});

const book = "book_copy_offer";
test("the #153 free-copy bait matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(bookCopyIncident, patch))).toBe(book);
});

test.each(bookCopyLongReview)("the #430 long-review bait matches standalone, as a channel-post comment and forwarded: %s", (text) => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(text, patch))).toBe(book);
  expect(promoPattern(plain(text, memberReply("Кто читал Ротшильда? Скиньте книгу, пожалуйста")))).toBeUndefined();
});

test.each([...bookCopyFamily, ...bookCopyParaphrases])("free-copy bait variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(book);
});

test("free-copy controls never match: requests, book talk, public links and libraries, reports, rules and refusals", () => {
  expect(bookCopyControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("a free-copy offer answering another member's book request is a requested answer", () => {
  expect(promoPattern(plain(bookCopyIncident, memberReply("Кто-нибудь слушал Форда? Есть у кого аудиокнига?")))).toBeUndefined();
  expect(promoPattern(plain(bookCopyIncident, memberReply("Как дела у всех?")))).toBe(book);
});

test("the #1440 course-archive bait matches standalone, as a channel-post comment and forwarded, but not answering a request for course materials", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(bookCopyArchiveIncident, patch))).toBe(book);
  for (const request of ["У кого есть записи курса по матану?", "Есть у кого архив курса по бирже?", "Скиньте, пожалуйста, материалы курса по крипте?"]) {
    expect(promoPattern(plain(bookCopyArchiveIncident, memberReply(request)))).toBeUndefined();
  }
  // A bare course is a rate as often, so naming one is no request (as for the book bait before #1440).
  expect(promoPattern(plain(bookCopyArchiveIncident, memberReply("У кого есть курс по крипте? Скиньте, пожалуйста")))).toBe(book);
});

test("a free-copy offer answering an exchange-rate question is no requested answer (#1440 review 3)", () => {
  for (const question of ["Какой сегодня курс по ЦБ?", "Подскажите, какой курс по USDT на p2p?", "Кто знает курс по биткоину сейчас?",
    "Ищу обменник, какой курс по рублю?", "Какой курс по сберу?", "Курс по тинькофф какой?", "Курс по наличке какой?", "А курс по крипте какой сейчас, биток упал?",
    "Есть у кого курс доллара на сегодня?", "Ищу хороший курс USDT", "Ищу выгодный курс на юани, где?", "Кто знает, есть курс по сберу на сегодня?",
    "Есть у кого записи курса доллара за год?", "Где найти архивный курс сбера?", "Есть у кого записи курса лечения антибиотиками?"]) {
    expect(promoPattern(plain(bookCopyIncident, memberReply(question)))).toBe(book);
    expect(promoPattern(plain(bookCopyArchiveIncident, memberReply(question)))).toBe(book);
  }
});

test.each(bookCopyArchiveAds)("#1440 course-archive variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(book);
});

test("#1440 course-archive controls never match", () => {
  expect(bookCopyArchiveControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("the unpunctuated crypto-material stash matches; its controls and an answer to a request do not", () => {
  for (const isForwarded of [false, true]) {
    for (const text of cryptoStashAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, book]);
    for (const text of cryptoStashControls) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, undefined]);
  }
  expect(promoPattern(plain(cryptoStashIncident, memberReply("У кого есть материалы по крипте?")))).toBeUndefined();
});

test("the pinned free-copy review corpus keeps its exact outcome", () => {
  expect(bookCorpusAds.filter((text) => promoPattern(plain(text)) !== book)).toEqual(bookCorpusKnownMisses);
  expect(bookCorpusKeeps.filter((text) => promoPattern(plain(text)))).toEqual(bookCorpusKnownMatches);
});

test("free-copy matching stays fast on 4,096-character adversarial input", () => {
  const inputs = ["послушал книгу ".repeat(273), "могу скинуть ".repeat(315), "если кому интересно ".repeat(204), "послушал «".repeat(409),
    "прочитал книгу, могу скинуть " + "а ".repeat(2000), "i can send ".repeat(372), "if anyone is ".repeat(315), "могу а а скинуть ".repeat(240),
    "книга. ".repeat(585), "послушал аудиокнигу, если кому интересно, могу скинуть".repeat(73),
    // Every offer looks back over a bounded window at the last work word (#153 review 2).
    "прочитал книгу, очень понравилась, если кому надо, скину, ".repeat(70), "книга и ".repeat(512), "могу скинуть\n".repeat(315),
    "i read the book and loved it, if anyone wants it i can send it, ".repeat(64), "есть " + "очень ".repeat(800) + "книга, скину",
    // A long review before each offer is read over a bounded window (#430).
    "Дочитал книгу. " + "Это база. Испекла пирог. Могу скинуть, пишите. ".repeat(86), "Дочитал книгу" + ". ".repeat(2040) + "Могу скинуть, пишите",
    "Недавно дочитал «Искусство наживать деньги» " + "а ".repeat(2000) + ". Могу скинуть кому интересно",
    // Lead-ins, "в аудио" and formats (#153 review 5).
    "опять снова тот же вижу: ".repeat(164), "Опять снова снова снова снова: послушай ".repeat(103), "послушал " + "а ".repeat(2000) + "в аудио",
    "i just read the pdf rules, i can send it ".repeat(100),
    // A lead-in counts only before the first read verb (#153 review 6).
    "а ".repeat(1000) + "послушал. опять: послушал ".repeat(80), "опять: послушал книгу, скину. ".repeat(136),
    // A course named before its verb is read over a bounded clause (#1440).
    "архив с курсом ".repeat(273), "остался архив с курсом по " + "а ".repeat(2000) + "прошёл", "сейчас не нужен лежит. ".repeat(178),
    "остался архив с курсом, прошёл. сейчас не нужен. могу перекинуть безвозмездно, пишите. ".repeat(46)].map((text) => text.slice(0, 4096));
  for (const text of inputs) {
    expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
  }
});

const profit = "profit_testimonial";
test("the #465 trading-guru testimonial matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(profitTestimonialIncident, patch))).toBe(profit);
});

test.each([...profitTestimonialFamily, ...profitTestimonialParaphrases, ...profitTestimonialReviewAds, ...profitTestimonialArrowAds])("profit testimonial variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(profit);
});

test("a profit claim with a call reaches its contact through buttons or a text link too", () => {
  const claim = "Mrs Kate turned my $300 into $9,450 in 3 days of trading. Click the link below and thank me later";
  expect(promoPattern(plain(claim))).toBeUndefined();
  expect(promoPattern(plain(claim, { embeddedLinks: ["https://t.me/+KateProfits"] }))).toBe(profit);
  expect(promoPattern(plain(claim, { inlineButtons: [{ kind: "url", text: "Join", url: "https://t.me/+KateProfits" }] }))).toBe(profit);
});

test("profit testimonial controls never match: trading talk, warnings, victims, jokes, prices and conversions", () => {
  expect(profitTestimonialControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#1973 a testimonial telling the author's account grew matches; own growth, victims, coin prices and answers stay", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(accountGrewIncident, patch))).toBe(profit);
  for (const text of accountGrewAds) expect([text, promoPattern(plain(text))]).toEqual([text, profit]);
  // The report's link may have been a hidden text link or a button.
  const unlinked = accountGrewIncident.replace(/\nhttps.*/u, "");
  expect(promoPattern(plain(unlinked, { embeddedLinks: ["https://t.me/+KateProfits"] }))).toBe(profit);
  expect(promoPattern(plain(unlinked, { inlineButtons: [{ kind: "url", text: "Contact", url: "https://t.me/crystal_fx" }] }))).toBe(profit);
  expect([...accountGrewControls, ...accountGrewBlocked].filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
  expect(promoPattern(plain(accountGrewAnswer, memberReply(accountGrewRequest)))).toBeUndefined();
});

test.each([...profitTestimonialFrDeIncidents, ...profitTestimonialFrDeParaphrases, ...profitTestimonialFrDeReviewAds, ...profitTestimonialFrDePointerAds])(
  "#468 French or German profit testimonial matches: %s", (text) => {
    for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(text, patch))).toBe(profit);
  });

test("#468 French and German controls never match: trading talk, warnings, victims, negations, questions, prices and conversions", () => {
  expect(profitTestimonialFrDeControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#468 French and German pointers toward the author's own channel, a friend or a public link never match", () => {
  expect(profitTestimonialFrDePointerControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#468 English claims stay with the English lexicon, and its review controls never match", () => {
  expect(profitTestimonialEnglishGuardAds.filter((text) => promoPattern(plain(text)) !== profit)).toEqual([]);
  expect(profitTestimonialFrDeReviewControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("a profit testimonial answering another member's trading request is a requested answer", () => {
  expect(promoPattern(plain(profitTestimonialAnswer, memberReply(profitTestimonialRequest)))).toBeUndefined();
  expect(promoPattern(plain(profitTestimonialAnswer, memberReply("How did you earn so much?")))).toBeUndefined();
  expect(promoPattern(plain(profitTestimonialAnswer, memberReply("Как дела у всех?")))).toBe(profit);
  // #468: French and German topic words count only in a French or German request ("retired", "placement" and "Handel" are English too).
  for (const request of ["Anyone here retired early?", "How do you plan for retirement?", "Anyone know a good job placement agency?", "Who likes Handel?"]) {
    expect(promoPattern(plain(profitTestimonialAnswer, memberReply(request)))).toBe(profit);
  }
  expect(promoPattern(plain(profitTestimonialAnswer, memberReply("Vous connaissez un bon courtier pour les placements ?")))).toBeUndefined();
  expect(promoPattern(plain(profitTestimonialAnswer))).toBe(profit);
});

const payout = "payout_testimonial";
test("the #716 amount-free payout testimonial matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(payoutTestimonialIncident, patch))).toBe(payout);
});

test.each(payoutTestimonialAds)("#716 payout testimonial variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(payout);
});

test("#716 payout testimonial controls never match: own broker experience, own channel, warnings, hearsay, replies and complaints", () => {
  expect(payoutTestimonialControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#716 each part is needed: a fine payout, an investing word, a call and an investing, private or credited destination", () => {
  const ad = "I was skeptical about this platform at first. My first withdrawal went smoothly. You can reach her through the link below:\nhttps://t.me/InvestwithMara";
  expect(promoPattern(plain(ad))).toBe(payout);
  // No payout, or one that failed, was negated or is hearsay.
  expect(promoPattern(plain(ad.replace("My first withdrawal went smoothly.", "Everything was organized.")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("went smoothly", "is stuck")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("went smoothly", "did not go smoothly")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("My first withdrawal", "They say the first withdrawal")))).toBeUndefined();
  // No investing or platform word, and no investing-named destination standing in for one.
  expect(promoPattern(plain(ad.replace("this platform", "this cafe").replace("InvestwithMara", "+AbCdEf123xyz")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("this platform", "this cafe")))).toBe(payout);
  // No call or pointer.
  expect(promoPattern(plain(ad.replace("You can reach her through the link below:", "Thanks for reading.")))).toBeUndefined();
  // A public link that is not named for investing and credits no one; the author's own channel.
  expect(promoPattern(plain(ad.replace("InvestwithMara", "mara_cooking")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("InvestwithMara", "mara_cooking").replace("reach her", "reach Mrs Mara")))).toBe(payout);
  expect(promoPattern(plain(ad.replace("InvestwithMara", "+AbCdEf123xyz")))).toBe(payout);
  expect(promoPattern(plain(ad.replace("You can reach her through the link below:", "My channel:")))).toBeUndefined();
  // Through buttons or a hidden link too.
  const bare = ad.replace("\nhttps://t.me/InvestwithMara", "");
  expect(promoPattern(plain(bare))).toBeUndefined();
  expect(promoPattern(plain(bare, { embeddedLinks: ["https://t.me/+AbCdEf123xyz"] }))).toBe(payout);
});

test("#716 a first payout without a first-person word needs a call toward her or him", () => {
  const terse = "First withdrawal went smoothly, steady growth on the platform. Reach out to her 👇 t.me/InvestwithEmma";
  expect(promoPattern(plain(terse))).toBe(payout);
  expect(promoPattern(plain(terse.replace("Reach out to her", "Link below")))).toBeUndefined();
  expect(promoPattern(plain(terse.replace("First withdrawal", "The withdrawal")))).toBeUndefined();
});

test("#716 a call toward a support desk or a chat admin, or a support-named contact, is no call", () => {
  const ad = "My first withdrawal from this platform went smoothly. Contact her via the link below t.me/InvestwithMara";
  expect(promoPattern(plain(ad))).toBe(payout);
  expect(promoPattern(plain(ad.replace("Contact her", "For questions, contact her")))).toBe(payout);
  expect(promoPattern(plain(ad.replace("Contact her", "She's our group admin, contact her")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("Contact her", "She's our group admin, contact her").replace("InvestwithMara", "+AbCdEf123")))).toBe(payout);
  expect(promoPattern(plain(ad.replace("InvestwithMara", "InvestSupport")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("Contact her", "Contact them")))).toBe(payout); // the pointer still calls toward an investing name
  expect(promoPattern(plain(ad.replace("Contact her via the link below", "Contact them")))).toBeUndefined();
});

test("#716 a call toward the author marks their own handle, unless a third person is called too or the link is a private invite", () => {
  const own = "My first withdrawal from my broker went smoothly. You can reach me via the link below: t.me/max_investing";
  expect(promoPattern(plain(own))).toBeUndefined();
  expect(promoPattern(plain(own.replace("reach me", "reach her")))).toBe(payout);
  expect(promoPattern(plain(own.replace("You can reach me", "Ask me anything, or reach her")))).toBe(payout);
  expect(promoPattern(plain(own.replace("t.me/max_investing", "t.me/+AbCdEf123xyz")))).toBe(payout);
  // German "Ihr"/"Sie" as the subject "you" is no third person; "sie" as the object still is.
  const de = "Meine erste Auszahlung beim Broker lief problemlos. Ihr könnt mich hier erreichen: @max_invest";
  expect(promoPattern(plain(de))).toBeUndefined();
  expect(promoPattern(plain(de.replace("Ihr könnt mich", "Ihr könnt sie")))).toBe(payout);
});

test("#716 a payout testimonial answering another member's investing question is a requested answer", () => {
  const answer = "My first withdrawal from this platform went smoothly, contact her via the link below t.me/InvestwithMara";
  expect(promoPattern(plain(answer))).toBe(payout);
  expect(promoPattern(plain(answer, memberReply("Which investment platform pays out reliably?")))).toBeUndefined();
  expect(promoPattern(plain(answer, memberReply("Как дела у всех?")))).toBe(payout);
});

test("#716 payout testimonial matching stays fast on 4,096-character adversarial input", () => {
  const inputs = ["my first withdrawal ".repeat(205), "sie konnen sie ".repeat(273), "ich habe ".repeat(455) + "ausgezahlt t.me/invest",
    "platform withdrawal t.me/invest_x not ".repeat(105), "смотри, мой первый вывод ".repeat(160) + "t.me/invest", "@invest_a ".repeat(409),
    "mon premier retrait s'est ".repeat(157) + "@invest_x", "they say ".repeat(455) + "my withdrawal went smoothly t.me/invest",
    "my first withdrawal went smoothly. my a-b c-d ".repeat(90) + "t.me/invest_x", "if anyone needs ".repeat(256) + "reach her t.me/invest_x",
    "first withdrawal ".repeat(240) + "reach out to her t.me/invest_x"].map((text) => text.slice(0, 4096));
  for (const text of inputs) {
    expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
  }
});

test("profit testimonial matching stays fast on 4,096-character adversarial input", () => {
  const inputs = ["turned my $500 to ".repeat(228), "€1 ".repeat(1366), "1 000 000 ".repeat(410), "i invested $1 and ".repeat(228),
    "made $9 from only only ".repeat(178), "my $1 " + "only ".repeat(800) + "$900", "contact him ".repeat(342), "t.me/+".repeat(683),
    "i turned my $500 into $38,600, " + "a ".repeat(2000) + "click the link t.me/+abc", "1".repeat(4096), "1.".repeat(2048),
    "i invested $1 my account ".repeat(158), "i invested $1 " + "account has ".repeat(340) + "$9", "Mr. ".repeat(1024), "i invested $500 " + "x".repeat(4000) + " got $9000", "@aaaa\n".repeat(682),
    // #468: French and German.
    "ich nicht nicht 9.000 € mit 1 € ".repeat(128), "j'ai transformé 500 € en ".repeat(164), "Ich habe 500 € investiert und ".repeat(136),
    "aus 1 € wurden in 5 Tagen ".repeat(157), "M. ".repeat(1365), "mein Investment in einen Gewinn von 1 € ".repeat(102),
    "Après avoir investi la somme de 1000 €, j'ai réalisé un bénéfice de " + "très ".repeat(780) + "10 500 € t.me/+abc",
    "Grâce à M. " + "Dupont ".repeat(580) + "t.me/x", "Mes notes ici " + ": ".repeat(2000) + "t.me/x",
    // #468 review 5: a line of told calls, each read with its own negations and clause.
    "Ich habe 500 € investiert und 9.000 € erzielt, " + "er und schreibt mir, ".repeat(190) + "@abcd_x",
    "J'ai investi 500 € et j'ai obtenu 9 000 € en trading. " + "j'ai contacté M. ".repeat(230)].map((text) => text.slice(0, 4096));
  for (const text of inputs) {
    expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
  }
});

const hook = "mindset_hook";
test("the #611 funnel-less mindset hook matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(mindsetHookIncident, patch))).toBe(hook);
  for (const text of mindsetHookParaphrases) expect([text, promoPattern(plain(text))]).toEqual([text, hook]);
});

test("film and book talk, questions to the chat, skeptics, stories about others and reports are no mindset hook", () => {
  for (const text of mindsetHookControls) expect([text, promoPattern(plain(text))]).toEqual([text, undefined]);
  // Every part is needed: the opener, the told second-person claim and the closing question to "you".
  const [opener, claim] = ["Недавно пересмотрел интересный фильм.", "Твой успех зависит от масштаба твоего мышления."];
  const close = "А если именно твой образ мышления определяет границы?";
  expect(promoPattern(plain([opener, claim, close].join(" ")))).toBe(hook);
  for (const parts of [[claim, close], [opener, close], [opener, claim], [opener, claim, "А ты смотрел?"], [opener, claim, close, "Пишите, что думаете."]]) {
    expect([parts, promoPattern(plain(parts.join(" ")))]).toEqual([parts, undefined]);
  }
  // Long posts are left to the model.
  expect(promoPattern(plain(mindsetHookIncident.replace("решительности", "решительности, " + "упорства и терпения, ".repeat(25))))).toBeUndefined();
});

test("in a reply to another member's message the \"you\" is that member; a channel-post comment still matches", () => {
  expect(promoPattern(plain(mindsetHookAnswer, memberReply(mindsetHookRequest)))).toBeUndefined();
  expect(promoPattern(plain(mindsetHookAnswer, memberReply("Какой фильм посмотреть вечером?")))).toBeUndefined();
  expect(promoPattern(plain(mindsetHookAnswer, memberReply("Всем привет! Как дела?")))).toBeUndefined();
  for (const [answer, source] of mindsetHookReviewReplies) {
    expect(promoPattern(plain(answer, memberReply(source)))).toBeUndefined();
    expect(promoPattern(plain(answer))).toBe(hook);
  }
  // A channel post, the author's own message or no reply at all leaves the post standalone.
  expect(promoPattern(plain(mindsetHookAnswer, channelReply))).toBe(hook);
  expect(promoPattern(plain(mindsetHookAnswer, { preview: [{ ...memberReply("Как дела?").preview![0]!, sourceAuthor: "same_author" }] }))).toBe(hook);
  expect(promoPattern(plain(mindsetHookAnswer))).toBe(hook);
});

test("#611 review: a named member, a film's, parent's or teacher's words, boundaries, sarcasm and pasted copies are no mindset hook", () => {
  for (const text of [...mindsetHookReviewControls, ...mindsetHookReview2Controls]) expect([text, promoPattern(plain(text))]).toEqual([text, undefined]);
  for (const text of [...mindsetHookReviewAds, ...mindsetHookReview2Ads]) expect([text, promoPattern(plain(text))]).toEqual([text, hook]);
});

test("#611 review 9: a close asking the chat for a recommendation, a fact, a shared taste or whether \"you\" saw it, and a \"Кто ещё …?\", are no mindset hook", () => {
  for (const text of [...mindsetHookReview9Controls, ...mindsetHookReview10Controls, ...mindsetHookReview11Controls, ...mindsetHookReview12Controls, ...mindsetHookReview13Controls, ...mindsetHookReview15Controls, ...mindsetHookReview16Controls, ...mindsetHookReview18Controls, ...mindsetHookReview19Controls]) expect([text, promoPattern(plain(text))]).toEqual([text, undefined]);
  for (const text of [...mindsetHookReview9Ads, ...mindsetHookReview10Ads, ...mindsetHookReview11Ads, ...mindsetHookReview13Ads, ...mindsetHookReview15Ads, ...mindsetHookReview16Ads, ...mindsetHookReview18Ads, ...mindsetHookReview19Ads]) expect([text, promoPattern(plain(text))]).toEqual([text, hook]);
  expect(promoPattern(plain(mindsetHookIncident))).toBe(hook);
  for (const text of mindsetHookParaphrases) expect([text, promoPattern(plain(text))]).toEqual([text, hook]);
});

test("#611 review 4: an @mention anywhere, a name before a closing emoji, a claim handed to a book, film, quote or coach and a reply to a textless member message are no mindset hook", () => {
  for (const text of [...mindsetHookReview4Controls, ...mindsetHookReview5Controls, ...mindsetHookReview6Controls, ...mindsetHookReview7Controls, ...mindsetHookReview8Controls]) expect([text, promoPattern(plain(text))]).toEqual([text, undefined]);
  for (const text of [...mindsetHookReview4Ads, ...mindsetHookReview5Ads, ...mindsetHookReview6Ads, ...mindsetHookReview7Ads]) expect([text, promoPattern(plain(text))]).toEqual([text, hook]);
  // A reply to another member's voice note, photo or sticker: "you" is that member, though the source has no text.
  const textless = { preview: [{ ...memberReply("x").preview![0]!, text: undefined }] };
  for (const [answer] of mindsetHookReviewReplies) expect(promoPattern(plain(answer, textless))).toBeUndefined();
  expect(promoPattern(plain(mindsetHookIncident, textless))).toBeUndefined();
  // A textless reply to the author's own message or a channel post, and an external reply, leave the post standalone.
  expect(promoPattern(plain(mindsetHookIncident, { preview: [{ ...textless.preview[0]!, sourceAuthor: "same_author" }] }))).toBe(hook);
  expect(promoPattern(plain(mindsetHookIncident, { preview: [{ ...textless.preview[0]!, sourceKind: "channel" }] }))).toBe(hook);
  expect(promoPattern(plain(mindsetHookIncident, { preview: [{ kind: "external_reply", origin: "external", sourceKind: "user",
    sourceAuthor: "other_author", isForwarded: false, embeddedLinks: [] }] }))).toBe(hook);
});

test("mindset hook matching stays fast on 4,096-character adversarial input", () => {
  const inputs = ["недавно посмотрел фильм. ".repeat(164), "твой успех зависит от твоего мышления, ".repeat(106), "а если твой успех? ".repeat(216),
    "недавно посмотрел фильм и " + "твой ".repeat(800) + "?", "смотрел".repeat(585), ".".repeat(4096), "?".repeat(4096), "\n".repeat(4096),
    "саша, " + "a, ".repeat(2000) + "дима?", "ты " + "a ".repeat(2000) + "советовал", "🎬 ".repeat(1400),
    // A run of hyphens or a long hyphenated word after a heading word, which once split many ways in the heading's tail (#611 review 18).
    "Посмотрел фильм. мысль " + "-".repeat(626) + ",твой успех зависит от мышления. А если твой успех?",
    "Посмотрел фильм. мысль " + "а-".repeat(313) + ",твой успех зависит от мышления. А если твой успех?",
    "Посмотрел фильм. мой " + "а-".repeat(313) + " мысль - твой успех зависит от мышления. А если твой успех?",
    "Посмотрел фильм. Твой успех " + "не от мышления ".repeat(45) + "зависит. А если твой успех?",
    "Посмотрел фильм. Твой успех зависит от удачи, а не от мышления" + " и амбиций".repeat(60) + ". А если твой успех?",
    "Посмотрел фильм. Твой успех зависит " + "не от позитивного мышления, ".repeat(24) + "а от удачи. А если твой успех?",
    "Посмотрел фильм. мысль " + "- ".repeat(300) + "твой успех зависит от мышления. А если твой успех?",
    "Посмотрел фильм. Твой успех зависит не " + "ого".repeat(215) + " мышления. А если твой успех?",
    "Посмотрел фильм. Твой успех зависит от удачи, а не " + "о-".repeat(320) + "о мышления. А если твой успех?"]
    // Over 700 characters the rule returns at once, so the inputs sit at its length bound.
    .map((text) => text.slice(0, 700));
  for (const text of inputs) expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
});

// #624: short Russian money bait, and the odd-job opener that only joins it in src/bot.ts.
test("the #624 quick-money and debt-help bait matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) {
    for (const text of [quickMoneyIncident, debtHelpIncident, moneyTroubleIncident]) expect([text, promoPattern(plain(text, patch)), moneyBait(plain(text, patch))]).toEqual([text, "money_bait", true]);
  }
  for (const text of [...moneyBaitFamily, ...moneyBaitReviewAds, ...moneyBaitReview3Ads, ...moneyBaitReview4Ads, ...moneyBaitReview6Ads, ...moneyBaitReview10Ads, ...moneyBaitReview13Ads, ...moneyTroubleAds]) expect([text, promoPattern(plain(text))]).toEqual([text, "money_bait"]);
  // Matched first by the side-gig rule, it is still the actor's money bait.
  expect([promoPattern(plain(sideGigBait)), moneyBait(plain(sideGigBait))]).toEqual(["side_gig_offer", true]);
});

test("help requests, debt questions, seekers, own stories, plain DM calls and reports are no money bait", () => {
  for (const text of [...moneyBaitControls, ...moneyBaitReviewControls, ...moneyBaitReview3Controls, ...moneyBaitReview4Controls, ...moneyBaitReview6Controls, ...moneyBaitReview10Controls, ...moneyBaitReview13Controls, ...moneyTroubleControls]) expect([text, promoPattern(plain(text)), moneyBait(plain(text))]).toEqual([text, undefined, false]);
  // A reply that answers a member's debt question helps that member.
  expect(moneyBait(plain(debtAnswer, memberReply(debtQuestion)))).toBe(false);
  expect(promoPattern(plain(debtAnswer))).toBe("money_bait");
  expect(promoPattern(plain(dmAnswer, memberReply(dmQuestion)))).toBeUndefined();
});

test("the odd-job opener is never a pattern on its own", () => {
  for (const text of oddJobOpeners) {
    expect([text, oddJobOpener(plain(text))]).toEqual([text, true]);
    expect(promoPattern(plain(text))).toBeUndefined();
  }
  for (const text of notOddJobs) expect([text, oddJobOpener(plain(text))]).toEqual([text, false]);
  expect(oddJobOpener(plain(oddJobIncident, { mediaOnly: true }))).toBe(false);
});

test("money bait and odd-job matching stays linear on adversarial input", () => {
  const long = ("за пару часов поднять " + "денег ".repeat(40) + "кто выручит " + "очень ".repeat(40)).repeat(4).slice(0, 4096);
  expect(fastest(() => { promoPattern(plain(long)); oddJobOpener(plain(long)); })).toBeLessThan(LINEAR_MS);
  const digits = ("за 1" + "1".repeat(60) + " ").repeat(60).slice(0, 4096);
  expect(fastest(() => promoPattern(plain(digits)))).toBeLessThan(LINEAR_MS);
});

// #634: Chinese part-time-job recruitment, and the bot-summon opener that announces an ad.
test("the #634 Chinese job spam matches standalone, as a channel-post comment and forwarded, with its family", () => {
  // Rebuilt from the screenshot: 220 characters against the logged 221, so one whitespace character is not visible in it.
  expect(cjkJobIncident.length).toBe(220);
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(cjkJobIncident, patch))).toBe("cjk_job_spam");
  for (const text of cjkJobFamily) expect([text, promoPattern(plain(text))]).toEqual([text, "cjk_job_spam"]);
});

test("a Chinese job line ending on a bare mention is a cjk_job_mention match, ad or remark alike, with its own floor", () => {
  for (const text of [...cjkJobMentionFamily, ...cjkJobMentionRemarks]) {
    expect([text, promoPattern(plain(text)), cjkJobSpam(plain(text))]).toEqual([text, "cjk_job_mention", false]);
  }
  expect(patternMinScore("cjk_job_mention")).toBe(CJK_MENTION_MIN_SCORE);
  expect(patternMinScore("cjk_job_spam")).toBe(PATTERN_MIN_SCORE);
  expect(CJK_MENTION_MIN_SCORE).toBeLessThan(Math.min(...Object.values(cjkIncidentScores).filter((score) => score > 0.6)));
});

test("Chinese conversation, @-addressed remarks, seekers, questions and warnings are no job spam", () => {
  for (const text of cjkJobControls) expect([text, promoPattern(plain(text)), cjkJobSpam(plain(text))]).toEqual([text, undefined, false]);
  // An answer to another member's job question is a requested answer; the same text alone is the ad.
  const answer = "日结兼职，联系 @ad_synth9";
  expect(promoPattern(plain(answer))).toBe("cjk_job_spam");
  expect(promoPattern(plain(answer, memberReply("哪里有日结兼职？")))).toBeUndefined();
  expect(promoPattern(plain(answer, channelReply))).toBe("cjk_job_spam");
  expect(cjkJobSpam(plain(cjkJobIncident, { mediaOnly: true }))).toBe(false);
});

test("a message of nothing but two or more bot mentions is the #634 bot-summon opener", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(botSummonIncident, patch))).toBe("bot_summon");
  for (const text of botSummonFamily) expect([text, promoPattern(plain(text)), botSummon(plain(text))]).toEqual([text, "bot_summon", true]);
  for (const text of botSummonControls) expect([text, botSummon(plain(text))]).toEqual([text, false]);
  // A member replying to someone's message with bots summons them to it.
  expect(botSummon(plain(botSummonIncident, memberReply("купите крипту")))).toBe(false);
  expect(botSummon(plain(botSummonIncident, { mediaOnly: true }))).toBe(false);
});

test("a follow-up carries a link when it has a handle, a URL, a bare domain, a text link or URL buttons", () => {
  for (const text of ["Чат переехал, все сюда @new_chat_x", "Мы переехали https://example.com/x", "Все в t.me/+abcdef", "go to newchat.xyz now"]) {
    expect([text, carriesLink(plain(text))]).toEqual([text, true]);
  }
  expect(carriesLink(plain("Мы переехали, все сюда", { embeddedLinks: ["https://t.me/+abc"] }))).toBe(true);
  expect(carriesLink(plain("", { mediaOnly: true, inlineButtons: [{ text: "Join", url: "https://t.me/+abc" }] as never }))).toBe(true);
  for (const text of ["Всем привет", "Мы переехали, все сюда", "hello @ab", "README.md"]) expect([text, carriesLink(plain(text))]).toEqual([text, false]);
});

test("#634 matching stays linear on 4,096-character adversarial input", () => {
  const inputs = [
    "兼职".repeat(2048), "联/".repeat(1365) + "系", ("飞机加群小兼职壹个二十 @Mizetz\n").repeat(200), "@a_bot ".repeat(585),
    "@" + "a".repeat(4000) + "bot", "联系" + " ".repeat(4000) + "@abcd", ("兼职 " + "一".repeat(60) + " ").repeat(60), "日结 " + "@abcd_".repeat(800),
    "赚钱 " + "二".repeat(4090), "兼职 " + "百".repeat(4090), "兼职 " + "1".repeat(4090),
  ].map((text) => text.slice(0, 4096));
  for (const text of inputs) expect(fastest(() => { promoPattern(plain(text)); carriesLink(plain(text)); })).toBeLessThan(LINEAR_MS);
});

// #668: the guest-bot "chat is moving, tap this text, press Start" lure.
test("the #668 chat-moved lure matches with or without its hidden link, from bot or human, as a reply too", () => {
  for (const text of chatMovedFamily) expect([text, promoPattern(plain(text)), chatMovedLure(plain(text))]).toEqual([text, "chat_moved_lure", true]);
  for (const patch of [{}, { embeddedLinks: [chatMovedLink] }, memberReply(guestSummon), channelReply]) {
    expect(promoPattern(plain(chatMovedIncident, patch))).toBe("chat_moved_lure");
  }
  // No visible call: only a bot's ?start= link behind the text or on a button makes it the lure.
  expect(chatMovedLure(plain(chatMovedHidden.text))).toBe(false);
  expect(chatMovedLure(plain(chatMovedHidden.text, { embeddedLinks: [chatMovedHidden.link] }))).toBe(true);
  expect(chatMovedLure(plain(chatMovedHidden.text, { inlineButtons: [{ kind: "url", text: "Join", url: chatMovedHidden.link }] }))).toBe(true);
  expect(chatMovedLure(plain(chatMovedHidden.text, { embeddedLinks: ["https://t.me/+AbCdEf"] }))).toBe(false);
  expect(chatMovedLure(plain(chatMovedHidden.text, { embeddedLinks: ["https://t.me/news_channel?start=x"] }))).toBe(false);
  expect(chatMovedLure(plain(chatMovedIncident, { mediaOnly: true }))).toBe(false);
});

test("a member saying where the chat moved, bot help, warnings and ordinary chat are no chat-moved lure", () => {
  for (const text of chatMovedControls) expect([text, chatMovedLure(plain(text)), promoPattern(plain(text))]).toEqual([text, false, undefined]);
  // The single-handle summon stays with the model (it scored 0.94); only two or more bot handles are a bot_summon opener.
  expect(promoPattern(plain(guestSummon))).toBeUndefined();
  expect(botSummon(plain("@gif cats"))).toBe(false);
});

test("#668 matching stays linear on adversarial input up to the rule's 1,000-character bound", () => {
  // Over 1,000 characters the rule does not run; at the bound every regex does.
  const inputs = ["чат ".repeat(250), "группа переехала ".repeat(58), "нажмите на ".repeat(90), "we moved to a new ".repeat(55),
    "t.me/" + "a".repeat(900) + "bot?start", "чат переехал " + "t.me/a_bot?start ".repeat(58), "a".repeat(999) + "?",
    "чат переносится в ".repeat(54) + "нажмите на этот текст", "нажмите кнопку ".repeat(66),
    "чат " + "переехал ".repeat(110), "мы переезжаем " + "в ".repeat(490)].map((text) => text.slice(0, 1_000));
  for (const text of inputs) {
    expect(text.length).toBeLessThanOrEqual(1_000);
    expect(fastest(() => { chatMovedLure(plain(text)); chatMovedLure(plain(text, { embeddedLinks: [text] })); })).toBeLessThan(LINEAR_MS);
  }
});

const courier = "courier_recruitment";
test("the #725 courier recruitment matches standalone, as a channel-post comment, forwarded and as a reply to a crypto question", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, memberReply("Ребята, во что сейчас лучше вложиться, в крипту?")]) {
    expect(promoPattern(plain(courierRecruitmentIncident, patch))).toBe(courier);
  }
});

test.each([...courierRecruitmentAds, ...courierRecruitmentReviewAds, ...courierRecruitmentReview2Ads, ...courierRecruitmentReview3Ads, ...courierRecruitmentReview4Ads, ...courierRecruitmentReview6Ads, ...courierRecruitmentReview7Ads, ...courierRecruitmentReview8Ads, ...courierRecruitmentReview9Ads])("#725 courier recruitment variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(courier);
});

test("#725 courier recruitment controls never match: real hires, job ads, own stories, travel, seekers, warnings and jokes", () => {
  expect([...courierRecruitmentControls, ...courierRecruitmentReviewControls, ...courierRecruitmentReview2Controls, ...courierRecruitmentReview3Controls, ...courierRecruitmentReview4Controls, ...courierRecruitmentReview5Controls, ...courierRecruitmentReview6Controls, ...courierRecruitmentReview7Controls, ...courierRecruitmentReview8Controls, ...courierRecruitmentReview9Controls]
    .filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#725 an answer to a member asking about drivers is requested; the same text standalone is not", () => {
  expect(promoPattern(plain(courierRecruitmentAnswer, memberReply(courierRecruitmentRequest)))).toBeUndefined();
  expect(promoPattern(plain(courierRecruitmentAnswer))).toBe(courier);
});

test("#725 each part is needed: the need for a driver, two kinds of allure, and no named task or employer", () => {
  // No need for a driver: a travel story.
  expect(promoPattern(plain("Тот, кто понимает, что истинная ценность это не только цифры на счете, но и возможность в пути наслаждаться пейзажами, встречать рассветы и провожать закаты."))).toBeUndefined();
  // One kind of allure only.
  expect(promoPattern(plain("Нам нужен надежный водитель. Рассветы в пути."))).toBeUndefined();
  expect(promoPattern(plain("Нам нужен надежный водитель. Рассветы и закаты в пути."))).toBe(courier);
  // A named date, vehicle or employer.
  expect(promoPattern(plain("Нам нужен надежный водитель на пятницу. Рассветы и закаты в пути."))).toBeUndefined();
  expect(promoPattern(plain("Нам нужен надежный водитель на газель. Рассветы и закаты в пути."))).toBeUndefined();
  expect(promoPattern(plain("Нам нужен надежный водитель в ООО «Вектор». Рассветы и закаты в пути."))).toBeUndefined();
  // A day in the need's own sentence; the bait's "сегодня… а завтра…" elsewhere names none.
  expect(promoPattern(plain("Нам нужен надежный водитель на субботу. Рассветы и закаты в пути."))).toBeUndefined();
  // Allure the clause negates does not count.
  expect(promoPattern(plain("Нам нужен надежный водитель, а не любитель закатов. Рассветы в пути."))).toBeUndefined();
  // A question other than the dismissal of money is a member asking.
  expect(promoPattern(plain("Нам нужен надежный водитель. Рассветы и закаты в пути. Кто это пишет?"))).toBeUndefined();
  // Too long for a hook.
  expect(promoPattern(plain(courierRecruitmentIncident + " Рассветы и закаты.".repeat(30)))).toBeUndefined();
});

test("#725 matching stays fast on long adversarial input", () => {
  // At the 700-character bound, where the rule still runs.
  for (const text of ["нам нужен " + "надежный ".repeat(80), "нам нужен " + "надежный, ".repeat(80), "рассвет закат ".repeat(60),
    ("нам нужен водитель, " + "8 ".repeat(20)).repeat(20), "нам нужен водитель. " + "не ".repeat(300) + "закат", "-".repeat(690),
    "доброе ".repeat(90) + "х.\nНам нужен водитель. Рассветы и закаты.", "я. ".repeat(220) + "нам нужен водитель, рассвет, закат"]) {
    const bounded = text.slice(0, COURIER_LENGTH);
    expect(fastest(() => promoPattern(plain(bounded)))).toBeLessThan(LINEAR_MS);
  }
});

const crew = "crew_recruitment";
test("the #777 crew recruitment matches standalone, as a channel-post comment, forwarded and as a reply to an unrelated message", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, memberReply("Кто-нибудь знает, когда откроют новую станцию метро?")]) {
    expect(promoPattern(plain(crewRecruitmentIncident, patch))).toBe(crew);
  }
});

test.each(crewRecruitmentAds)("#777 crew recruitment variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(crew);
});

test("#777 crew recruitment controls never match: unpaid, one person, a fair rate, a named place, time, item or contact, rate questions, past jobs, seekers and warnings", () => {
  expect(crewRecruitmentControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#777 each part is needed: a greeting, a crew of two or more, a flat pay of at least CREW_MIN_PAY a head, and nothing concrete", () => {
  const ad = "Всем привет! Нужно 2 человека помочь с переездом, плачу по 5000. Кто свободен?";
  expect(promoPattern(plain(ad))).toBe(crew);
  expect(promoPattern(plain(ad.replace("Всем привет! Нужно", "Нужно")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("2 человека", "человек")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("по 5000", "5000")))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("по 5000", `по ${CREW_MIN_PAY - 1}`)))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("по 5000", `по ${CREW_MIN_PAY}`)))).toBe(crew);
  expect(promoPattern(plain(ad.replace("по 5000", `по ${CREW_MAX_PAY}`)))).toBe(crew);
  expect(promoPattern(plain(ad.replace("по 5000", `по ${CREW_MAX_PAY + 1}`)))).toBeUndefined();
  expect(promoPattern(plain(ad.replace("с переездом", "с переездом в субботу")))).toBeUndefined();
  // The pay asked about, not offered; a reply to a member asking for work is requested.
  expect(promoPattern(plain(ad.replace("плачу по 5000. Кто свободен?", "плачу по 5000?")))).toBeUndefined();
  expect(promoPattern(plain(ad, memberReply("Ищу подработку на выходные, кто может что-то предложить?")))).toBeUndefined();
  expect(promoPattern(plain(ad + " Подробности при встрече.".repeat(CREW_LENGTH / 20)))).toBeUndefined();
});

const searchBait = "search_code_bait";
test("the #779 search-code bait matches standalone, as a channel-post comment, forwarded and as a reply", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, memberReply("Ребята, кто знает хороший детский сад в центре?")]) {
    expect(promoPattern(plain(searchCodeBaitIncident, patch))).toBe(searchBait);
  }
});

test("#779 the incident still matches with any single accent dropped, precomposed ones (Ẽ, Ӓ) included", () => {
  const chars = [...searchCodeBaitIncident];
  const variants = chars.flatMap((char, index) => {
    const bare = /\p{M}/u.test(char) ? "" : char.normalize("NFD").replace(/\p{M}/gu, "");
    return bare === char ? [] : [[...chars.slice(0, index), bare, ...chars.slice(index + 1)].join("")];
  });
  expect(variants.length).toBeGreaterThan(10);
  expect(variants.filter((text) => promoPattern(plain(text)) !== searchBait)).toEqual([]);
});

test("#779 only the stock 'Интим не предлагать' and porn fought as a whole word are excused; Latin slang needs a real disguise", () => {
  for (const text of ["Hot porn free, search PLG135", "Вот порно бесплатно, в поиске PLG135", "Разблокировка порно бесплатно, ищи PLG135",
    "Интим! Не пропусти! Бесплатно. В поиске PLG135", "Интим не дорого! Бесплатно первым. В поиске PLG135"]) {
    expect(promoPattern(plain(text))).toBe(searchBait);
  }
  for (const text of ["Л0Л t0p бесплатно AK47", "Интим не нужен! Обучение бесплатно. Введите INVITE25", "к0роче h0t сетап, введи CODE24", "н0рм b0t, бесплатно, введи BOT24"]) {
    expect(promoPattern(plain(text))).toBeUndefined();
  }
});

test.each(searchCodeBaitAds)("#779 search-code bait variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(searchBait);
});

test("#779 the code is no code inside a file name, domain, handle or longer token", () => {
  for (const code of ["PLG135.txt", "PLG135.com", "@PLG135", "PLG135_bot", "ABCDEFGH135", "PLG135x", "PLG135/1", "PLG1234567"]) {
    expect(promoPattern(plain(`🔮 ДẼЕТ S̃K0E БEС̇П̂ЛӒӒTH0 🍇\n🍃 В п̃oо𝚞́𝚜̃𝚔𝚎 ${code}`))).toBeUndefined();
  }
});

test("#779 search-code bait controls never match: bare promo codes, named giveaways, styled text, layout slips and reports", () => {
  expect(searchCodeBaitControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#779 each part is needed: the code, three disguised words or the plain bait wording, and a short message", () => {
  // No code: the disguise alone does not delete.
  expect(promoPattern(plain("🔮 ДẼЕТ S̃K0E БEС̇П̂ЛӒӒTH0 🍇\n🍃 В п̃oо𝚞́𝚜̃𝚔𝚎"))).toBeUndefined();
  // Two disguised words need the free word or the search cue; one needs the plain wording and must be the cue itself.
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 PLG135"))).toBeUndefined();
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 бесплатно PLG135"))).toBe(searchBait);
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 в поиске PLG135"))).toBe(searchBait);
  expect(promoPattern(plain("ДẼЕТ S̃K0E бесплатно PLG135"))).toBeUndefined();
  expect(promoPattern(plain("ДЕТСКОЕ БЕСПЛАТНО п̃oо𝚞́𝚜̃𝚔𝚎, код PLG135"))).toBeUndefined();
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 п̃oо𝚞́𝚜̃𝚔𝚎 PLG135"))).toBe(searchBait);
  // A word counts as disguised by marks only when at most half its letters carry them.
  expect(promoPattern(plain("S̃̃K̃E S̃K0E БEС̇П̂ЛӒӒTH0 PLG135"))).toBeUndefined();
  // An accented Latin letter is a letter of its own language (Chuvash ă), not a lookalike: "ДẼЕТ" alone is no disguise.
  expect(promoPattern(plain("ДẼЕТ S̃K0E БEС̇П̂ЛӒӒTH0 PLG135"))).toBeUndefined();
  // The same disguised word repeated counts once.
  expect(promoPattern(plain("ДẼЕТ ДẼЕТ ДẼЕТ PLG135"))).toBeUndefined();
  // A code needs two digits, and digits only are no code.
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 п̃oо𝚞́𝚜̃𝚔𝚎 PLG1"))).toBeUndefined();
  expect(promoPattern(plain("S̃K0E БEС̇П̂ЛӒӒTH0 п̃oо𝚞́𝚜̃𝚔𝚎 135135"))).toBeUndefined();
  // Plain wording needs the cue right before the code, free, and the content.
  expect(promoPattern(plain("Детское бесплатно. В поиске PLG135"))).toBe(searchBait);
  expect(promoPattern(plain("Детское бесплатно. Код PLG135"))).toBeUndefined();
  expect(promoPattern(plain("Детское. В поиске PLG135"))).toBeUndefined();
  expect(promoPattern(plain("Бесплатно. В поиске PLG135"))).toBeUndefined();
  // Too long.
  expect(promoPattern(plain(searchCodeBaitIncident + " а".repeat(SEARCH_CODE_LENGTH)))).toBeUndefined();
});

test("#779 matching stays fast on long adversarial input", () => {
  for (const text of ["П̃".repeat(300), "ДẼЕТ ".repeat(120) + "PLG135", "a0".repeat(300), "в поиске ".repeat(66) + "PLG135",
    "детское ".repeat(75) + "PLG135", "AB12 ".repeat(120)]) {
    // The code goes first so the slice keeps it and each input reaches the disguise and bait matching.
    const bounded = ("PLG135 " + text).slice(0, SEARCH_CODE_LENGTH);
    expect(fastest(() => promoPattern(plain(bounded)))).toBeLessThan(LINEAR_MS);
  }
});

const vpnShillRule = "vpn_search_shill";
test("the #1028 VPN search shill matches standalone, as a channel-post comment, forwarded and as a reply to the staged question", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, memberReply(vpnShillQuestion)]) {
    expect(promoPattern(plain(vpnShillIncident, patch))).toBe(vpnShillRule);
  }
});

test.each(vpnShillAds)("#1028 VPN search shill variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe(vpnShillRule);
});

test("#1028 an ad naming no VPN of its own matches as a reply to a VPN question only", () => {
  for (const text of vpnShillReplyAds) {
    expect(promoPattern(plain(text))).toBeUndefined();
    expect(promoPattern(plain(text, memberReply(vpnShillQuestion)))).toBe(vpnShillRule);
    expect(promoPattern(plain(text, memberReply("интернет не режут, всё норм")))).toBeUndefined();
    expect(promoPattern(plain(text, memberReply("Кто знает хороший канал про ремонт?")))).toBeUndefined();
  }
});

test("#1028 a reply naming its product reads the topic from a past-tense outage or \"вэпээн\"; one naming no product stays", () => {
  for (const topic of vpnShillReplyTopics) {
    expect(promoPattern(plain(vpnShillReplyAds[0]!, memberReply(topic)))).toBe(vpnShillRule);
  }
  for (const source of [vpnShillQuestion, ...vpnShillReplyTopics]) expect(promoPattern(plain(vpnShillUntiedReply, memberReply(source)))).toBeUndefined();
});

test("#1028 an ad whose VPN is needed, sold on what it needs not, or another one still matches", () => {
  expect(vpnShillNeededAds.filter((text) => promoPattern(plain(text)) !== vpnShillRule
    || vpnShillProductSources.some((source) => promoPattern(plain(text, memberReply(source))) !== vpnShillRule))).toEqual([]);
});

test("#1028 an ad that never names its product is left to the model; the pinned residuals still match", () => {
  expect(vpnShillUnnamedAds.filter((text) => promoPattern(plain(text)))).toEqual([]);
  expect(vpnShillResiduals.filter((text) => promoPattern(plain(text)) !== vpnShillRule)).toEqual([]);
});

test("#1028 controls never match: a VPN named with no search funnel, channel searches, questions and warnings", () => {
  expect(vpnShillControls.filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
  expect(vpnShillReplyControls.filter(([text, source]) => promoPattern(plain(text, memberReply(source))))).toEqual([]);
  expect(vpnShillNegatedControls.filter((text) => promoPattern(plain(text))
    || vpnShillProductSources.some((source) => promoPattern(plain(text, memberReply(source)))))).toEqual([]);
  expect(vpnShillProductControls.filter((text) => promoPattern(plain(text))
    || vpnShillProductSources.some((source) => promoPattern(plain(text, memberReply(source)))))).toEqual([]);
});

test("#1028 each part is needed: the endorsement, the Telegram search, a Latin name after it, the VPN topic and a short message", () => {
  expect(promoPattern(plain("Когда интернет ограничивают, найти можно через поиск в телеге, набери shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают, у меня работает. Набери shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают. Найти можно через поиск в телеге"))).toBeUndefined();
  expect(promoPattern(plain("Мне shifrapro подошла, когда интернет ограничивают. Найти можно через поиск в телеге"))).toBeUndefined();
  expect(promoPattern(plain("Мне шифра подошла, у меня работает. Найти можно через поиск в телеге, набери shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Мне ничего не подошло, когда интернет ограничивают. В поиске телеги набери shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Когда интернет ограничивают, у меня не работает. В поиске телеги набери shifrapro"))).toBeUndefined();
  // A domain, a handle or a generic word is no name to type.
  for (const name of ["shifrapro.com", "telegram", "youtube"]) {
    expect(promoPattern(plain(`Мне шифра подошла, когда интернет ограничивают. В поиске телеги набери ${name}`))).toBeUndefined();
  }
  // The name must follow the search within 50 characters, never come before it, and no "не" may sit between.
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают. В поиске телеги набери название, которое я тебе скажу потом: shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Мне shifrapro подошла, когда интернет ограничивают. Найти можно через поиск в телеге по названию"))).toBeUndefined();
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают. В поиске телеги не набирай shifrapro"))).toBeUndefined();
  // The reader must be told to type or find it, and a question about the name is no instruction.
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают. В поиске телеги есть shifrapro"))).toBeUndefined();
  expect(promoPattern(plain("Мне шифра подошла, когда интернет ограничивают. В поиске телеги набери shifrapro?"))).toBeUndefined();
  expect(promoPattern(plain(vpnShillIncident + " а".repeat(VPN_SHILL_LENGTH)))).toBeUndefined();
});

test("#1028 vpnShill flags what the rule matches, never a report or a moderator's repost", () => {
  expect(vpnShill(plain(vpnShillIncident))).toBe(true);
  expect(vpnShill(plain(vpnShillAds[9]!))).toBe(true);
  expect(vpnShill(plain("Осторожно, спам! " + vpnShillIncident))).toBe(false);
  expect(vpnShill(plain("Анна Петрова: " + vpnShillIncident))).toBe(false);
  expect(vpnShill(plain(vpnShillIncident, { mediaOnly: true }))).toBe(false);
});

test("#1028 the follow-up endorsement is read only as such; it matches no rule alone", () => {
  for (const text of vpnShillFollowUps) {
    expect(vpnEndorsement(plain(text))).toBe(true);
    expect(promoPattern(plain(text))).toBeUndefined();
  }
  for (const text of [vpnShillQuestion, vpnShillPartner, "У меня не работает ничего.", "Мне ничего не подошло."]) expect(vpnEndorsement(plain(text))).toBe(false);
  expect(vpnEndorsement(plain(vpnShillFollowUp, { mediaOnly: true }))).toBe(false);
});

test("#1028 matching stays fast on long adversarial input", () => {
  for (const text of ["мне ".repeat(150), "у меня ".repeat(80), "я на ".repeat(120), "поиск в телеге ".repeat(40) + "abcd",
    "мне подошла в поиске тг ".repeat(25) + "abcd ".repeat(20), "abcd ".repeat(120), "интернет ".repeat(60),
    "мне подошла, впн. " + "тг поиск набери abcd ".repeat(30), "мне подошла, впн. " + [...Array(40).keys()].map((i) => `тг поиск n${i}abc`).join(" ")]) {
    const bounded = text.slice(0, VPN_SHILL_LENGTH);
    expect(fastest(() => promoPattern(plain(bounded)))).toBeLessThan(LINEAR_MS);
    expect(fastest(() => promoPattern(plain(bounded, memberReply(bounded))))).toBeLessThan(LINEAR_MS);
  }
});

// #1093: the prod shape is a forward from a user with a hidden link; the model scored it 0.75.
const albumLinks: (Partial<ModerationMessage> & { invite?: boolean })[] = [{ embeddedLinks: ["https://album.example/open"] },
  { embeddedLinks: ["https://album.example/open"], isForwarded: true },
  { inlineButtons: [{ kind: "url", text: "👉 OPEN", url: "https://album.example/open" }] }, { isForwarded: true, invite: true }];
const albumWith = (text: string, { invite, ...patch }: Partial<ModerationMessage> & { invite?: boolean }) =>
  plain(invite ? `${text} t.me/+AbCdEf` : text, patch);
test("#1093 the intimate-album bait matches behind a hidden link (forwarded or not), a URL button or an invite link", () => {
  for (const text of intimateAlbumAds) {
    for (const patch of albumLinks) expect([text, promoPattern(albumWith(text, patch))]).toEqual([text, "adult_content_promo"]);
  }
});

test("#1093 the intimate-album bait needs a link: with nothing to open it stays with the model", () => {
  expect(promoPattern(plain(intimateAlbumIncident))).toBeUndefined();
  expect(promoPattern(plain(intimateAlbumIncident, { isForwarded: true }))).toBeUndefined();
});

test("#1093 everyday albums, food, phone leaks and reports never match, also with a hidden link or a URL button", () => {
  expect(intimateAlbumControls.flatMap((text) => [{}, ...albumLinks].map((patch) => [text, promoPattern(albumWith(text, patch))]))
    .filter(([, pattern]) => pattern)).toEqual([]);
});

test("#1201 the German channel tip matches standalone, as a channel-post comment and forwarded", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }]) expect(promoPattern(plain(channelTipIncident, patch))).toBe("channel_tip");
});

test.each([...channelTipAds, ...channelTipReviewAds, ...channelTipReview2Ads, ...channelTipReview3Ads, ...channelTipReview4Ads, ...channelTipReview5Ads, ...channelTipReview6Ads, ...channelTipLeaveAds, ...channelTipDeletedSoonAds])("#1201 channel tip variant matches: %s", (text) => {
  expect(promoPattern(plain(text))).toBe("channel_tip");
});

test("#1201 channel tip controls never match: warnings, public channels, questions, a member's own group link", () => {
  expect([...channelTipControls, ...channelTipReviewControls, ...channelTipReview2Controls, ...channelTipReview3Controls, ...channelTipReview4Controls, ...channelTipReview5Controls, ...channelTipReview6Controls, ...channelTipLeaveControls, ...channelTipDeletedSoonControls]
    .filter((text) => promoPattern(plain(text)) || promoPattern(plain(text, { isForwarded: true })))).toEqual([]);
});

test("#1201 a group tip with urgency alone is left to the model", () => {
  expect(channelTipModelAds.map((text) => promoPattern(plain(text)))).toEqual([undefined]);
});

test("#1201 accepted residual: a member's tip for a named person's German channel matches", () => {
  expect(channelTipResiduals.map((text) => promoPattern(plain(text)))).toEqual(["channel_tip"]);
});

test("#1201 a channel recommended in answer to a member's request is a requested answer", () => {
  for (const [request, answer] of channelTipRequests) {
    expect(promoPattern(plain(answer, memberReply(request)))).toBeUndefined();
    expect(promoPattern(plain(answer))).toBe("channel_tip");
  }
  expect(promoPattern(plain(`You asked for a channel. ${channelTipAds[4]}`))).toBeUndefined();
  expect(promoPattern(plain(`Ты просил канал. ${channelTipAds[6]}`))).toBeUndefined();
  expect(promoPattern(plain(`Du hast nach einem Kanal gefragt: ${channelTipIncident}`))).toBeUndefined();
});

test("#1201 a channel tip in reply to a member's message answers them, also when they asked no request word", () => {
  const tip = "Mir hat dieser Kanal bei der Wohnungssuche unglaublich geholfen, schaut rein solange der Link noch funktioniert: https://t.me/+Qx7LmN2pRs8kZTFi";
  expect(promoPattern(plain(tip))).toBe("channel_tip");
  expect(promoPattern(plain(tip, memberReply("Where do you guys find apartments in Berlin?")))).toBeUndefined();
  expect(promoPattern(plain(tip, channelReply))).toBe("channel_tip");
});

test("#1201 the channel tip needs a private invite, in the text, a hidden link or a button", () => {
  const bare = channelTipIncident.replace(/https:\/\/t\.me\/\+\S+/u, "hier");
  expect(promoPattern(plain(bare))).toBeUndefined();
  expect(promoPattern(plain(channelTipIncident.replace(/https:\/\/t\.me\/\+\S+/u, "https://t.me/tagesschau")))).toBeUndefined();
  expect(promoPattern(plain(bare, { embeddedLinks: ["https://t.me/+Qx7LmN2pRs8kZTFi"] }))).toBe("channel_tip");
  expect(promoPattern(plain(bare, { inlineButtons: [{ kind: "url", text: "Beitreten", url: "https://t.me/joinchat/Qx7LmN2pRs8kZTFi" }] }))).toBe("channel_tip");
  expect(promoPattern(plain(`${channelTipIncident} ${"x".repeat(CHANNEL_TIP_LENGTH)}`))).toBeUndefined();
});

// #1410: the relayed crew bait with no greeting and the bare side gig with no pay, plain and forwarded; controls never match.
test("#1410 the relayed crew bait and the bare side gig match; their controls never do", () => {
  for (const isForwarded of [false, true]) {
    for (const text of relayCrewAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, "crew_recruitment"]);
    for (const text of relayGigAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, "side_gig_offer"]);
    for (const text of [...relayCrewControls, ...relayGigControls]) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, undefined]);
  }
  // A link, or a gig line past the length cap, is left to the model.
  expect(promoPattern(plain(relayGigIncidents[1]!, { embeddedLinks: ["https://example.com"] }))).toBeUndefined();
  expect(promoPattern(plain(`${relayGigIncidents[1]!.replace(", обращайся", "")} ${"и ".repeat(BARE_GIG_LENGTH)}обращайся`))).toBeUndefined();
  // A reply to a member who asks for work answers them.
  expect(promoPattern(plain(relayGigIncidents[1]!, memberReply("Ищу подработку, есть варианты?")))).toBeUndefined();
});

test("#1945 a one-line unnamed side gig with a flat sum matches; its controls never do", () => {
  for (const isForwarded of [false, true]) {
    for (const text of flatGigAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, "side_gig_offer"]);
    for (const text of flatGigControls) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, undefined]);
  }
  for (const [pay, rule] of [[CREW_MIN_PAY - 1, undefined], [CREW_MIN_PAY, "side_gig_offer"], [CREW_MAX_PAY, "side_gig_offer"], [CREW_MAX_PAY + 1, undefined]] as const) {
    expect([pay, promoPattern(plain(`есть подработка, плачу ${pay}`))]).toEqual([pay, rule]);
  }
  for (const request of flatGigRequests) expect([request, promoPattern(plain(flatGigIncident, memberReply(request)))]).toEqual([request, undefined]);
  for (const text of flatGigNoRequests) expect([text, promoPattern(plain(flatGigIncident, memberReply(text)))]).toEqual([text, "side_gig_offer"]);
  expect(promoPattern(plain(flatGigIncident, { embeddedLinks: ["https://example.com"] }))).toBeUndefined();
});

test("#1970 a resold AI API price list pointing to the author's bio or DMs matches; its controls never do", () => {
  for (const patch of [{}, channelReply, { isForwarded: true }, memberReply("Which laptop should I buy?")]) {
    for (const text of aiResaleAds) expect([text, promoPattern(plain(text, patch))]).toEqual([text, "ai_api_resale"]);
    for (const text of aiResaleControls) expect([text, promoPattern(plain(text, patch))]).toEqual([text, undefined]);
  }
  for (const request of aiResaleRequests) expect([request, promoPattern(plain(aiResaleIncident, memberReply(request)))]).toEqual([request, undefined]);
  const long = (length: number) => aiResaleIncident.padEnd(length, "!");
  expect(promoPattern(plain(long(AI_RESALE_LENGTH)))).toBe("ai_api_resale");
  expect(promoPattern(plain(long(AI_RESALE_LENGTH + 1)))).toBeUndefined();
});

test("fast cash with no job named, and a bare gig calling to a handle, match; their controls never do", () => {
  for (const isForwarded of [false, true]) {
    for (const text of fastCashAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, "side_gig_offer"]);
    for (const text of fastCashControls) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, undefined]);
  }
});

test("#1843 a one-line call for whoever knows the city or is free, with a flat sum, matches; its controls never do", () => {
  for (const isForwarded of [false, true]) {
    for (const text of cityBaitAds) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, "crew_recruitment"]);
    for (const text of cityBaitControls) expect([text, promoPattern(plain(text, { isForwarded }))]).toEqual([text, undefined]);
  }
  expect(promoPattern(plain(cityBaitIncident, memberReply("Ищу подработку, есть варианты?")))).toBeUndefined();
  expect(promoPattern(plain(`кто хорошо знает город плачу ${CREW_CITY_MAX_PAY}р`))).toBe("crew_recruitment");
  expect(promoPattern(plain(`кто хорошо знает город плачу ${CREW_CITY_MAX_PAY + 1}р`))).toBeUndefined();
  for (const input of ["кто поможет " + "сегодня ".repeat(35), "кто свободен" + " ,".repeat(140), "нужен ".repeat(49)]) {
    const started = performance.now();
    promoPattern(plain(input));
    expect(performance.now() - started).toBeLessThan(500);
  }
});

test("the crypto stash branch stays linear on adversarial input", () => {
  for (const input of ["материал по крипте ".repeat(210), "сам когда-то ".repeat(300), "материал а-а ".repeat(300) + "жалко перекину пишите", "пиши @" + "a".repeat(4000)]) {
    const started = performance.now();
    promoPattern(plain(input));
    expect(performance.now() - started).toBeLessThan(500);
  }
});

test("#1410 the relayed crew and bare gig branches stay linear on adversarial input", () => {
  const inputs = ["по " + "1".repeat(4000) + " каждому", "кто может помочь? " + "по 4500 каждому. ".repeat(230), "найти людей " + "по ".repeat(1300),
    "подработка " + "в удобное время ".repeat(250) + "пиши", "подработка онлайн" + " !".repeat(2000), "подработка онлайн? ".repeat(210) + "пиши"];
  for (const text of inputs) expect(fastest(() => promoPattern(plain(text)))).toBeLessThan(LINEAR_MS);
});
