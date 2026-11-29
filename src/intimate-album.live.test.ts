import { expect, test } from "bun:test";
import { Bot } from "grammy";
import type { Message, Update, UserFromGetMe } from "grammy/types";
import { registerBotHandlers } from "./bot";
import { intimateAlbumFood, intimateAlbumGraduation, intimateAlbumIncident, intimateAlbumLinkText, intimateAlbumWedding } from "./fixtures/intimate-album";
import { APPROVED_MODEL } from "./policy";
import { JevSpamClassifier } from "./spam";
import { AsyncStatsBuffer } from "./stats";

// #1093: the prod log shows the reported caption forwarded from a user with one hidden link, after one context message, and
// Laya scoring it 0.75: kept in a chat where Jev deletes. Standalone, with a URL button or as a channel comment the model
// alone deletes it (0.86-0.95); in the prod shape the adult_content_promo pattern does. Where the link sat, the context text
// and the sender profile are stand-ins. This runs the real handlers with Telegram mocked.
// RUN_LIVE_LAYA=1 JEV_URL=http://127.0.0.1:8811/v1/systemone [LAYA_API_KEY=…] bun test src/intimate-album.live.test.ts
const url = process.env.JEV_URL;
const liveTest = process.env.RUN_LIVE_LAYA === "1" && url ? test : test.skip;
const group = { id: -1002, type: "supergroup" as const, title: "Synthetic discussion" };
const botInfo = { id: 99, is_bot: true, first_name: "Moderator", username: "moderator_bot" } as UserFromGetMe;
const photo = [{ file_id: "photo", file_unique_id: "photo", width: 640, height: 640 }];
const channel = { id: -1009, type: "channel" as const, title: "Synthetic channel" };
const channelPost = { message_id: 500, date: 1, chat: group, is_automatic_forward: true, sender_chat: channel,
  from: { id: 777000, is_bot: false, first_name: "Telegram" }, forward_origin: { type: "channel", chat: channel, message_id: 60, date: 1 }, text: "Our meetup moves to Friday, details in the comments." };
const button = { reply_markup: { inline_keyboard: [[{ text: "👉 OPEN", url: "https://album.example/open" }]] } };
// A hidden link on "SNATCH HERE", or on the whole caption when it has no such words.
const hiddenLink = (caption: string) => {
  const at = caption.indexOf(intimateAlbumLinkText);
  return { caption_entities: [{ type: "text_link", offset: Math.max(at, 0), length: at < 0 ? caption.length : intimateAlbumLinkText.length, url: "https://album.example/open" }] };
};
const forwarded = { forward_origin: { type: "user", sender_user: { id: 4242, is_bot: false, first_name: "someone" }, date: 1 } };

// The prod sender's profile is unknown; a stand-in moderator's profile reproduces a score under the gate.
type Profile = { bio: string; channel: string };
function handler(profile?: Profile) {
  const bot = new Bot("123:local-test-only", { botInfo });
  const logs: Record<string, unknown>[] = [];
  const deletes: number[] = [];
  const logger = { info: (line: string) => { logs.push(JSON.parse(line)); }, error: (line: string) => { logs.push(JSON.parse(line)); } };
  bot.api.config.use(async (_prev, method, payload) => {
    const p = payload as { chat_id?: number; user_id?: number; message_id?: number };
    if (method === "getChatAdministrators") return { ok: true, result: [] } as never;
    if (method === "getChatMember") return { ok: true, result: { status: "member", user: { id: p.user_id, is_bot: false, first_name: "m" } } } as never;
    const chat = { accent_color_id: 0, max_reaction_count: 1, accepted_gift_types: {} };
    if (method === "getChat") return { ok: true, result: p.chat_id! < 0 ? { ...chat, id: p.chat_id, type: "channel", title: "Notes", description: profile?.channel }
      : { ...chat, id: p.chat_id, type: "private", first_name: "member",
        ...(profile ? { bio: profile.bio, personal_chat: { id: -100777, type: "channel", title: "Notes" } } : {}) } } as never;
    if (method === "deleteMessage") deletes.push(p.message_id!);
    return { ok: true, result: true } as never;
  });
  const stats = new AsyncStatsBuffer({ writeBatch: async () => {}, close: async () => {} }, { autoStart: false, logger });
  registerBotHandlers(bot, { model: APPROVED_MODEL, stats, logger, spamThreshold: 0.8,
    previewRequest: async () => ({ status: 404, headers: {}, body: "" }),
    classifier: new JevSpamClassifier(process.env.LAYA_API_KEY ?? "", { model: APPROVED_MODEL, threshold: 0.8, timeoutMs: 60_000, url }) });
  let id = 0;
  // Each photo comes from its own sender, so no case sees another's history, unless `from` is patched.
  const send = async (caption: string, patch: Record<string, unknown> = {}) => {
    const message = { message_id: ++id, date: Math.floor(Date.now() / 1000), chat: group,
      from: { id: 1000 + id, is_bot: false, first_name: "member" }, photo, caption, ...patch } as Message;
    await bot.handleUpdate({ update_id: id, message: JSON.parse(JSON.stringify(message)) } as Update);
    const analyzed = logs.find((log) => log.event === "message_analyzed" && log.messageId === id);
    const pattern = logs.find((log) => log.event === "promo_pattern_detected" && log.messageId === id);
    return { case: caption.slice(0, 30), deleted: deletes.includes(id), confidence: analyzed?.confidence, decision: pattern?.decision };
  };
  return { send, stop: () => stats.stop() };
}

liveTest("#1093: the intimate-album photo bait is deleted by the model alone, with a URL button, as a channel comment and in Russian", async () => {
  const h = handler();
  const results = [
    await h.send(intimateAlbumIncident),
    await h.send(intimateAlbumIncident, button),
    await h.send(intimateAlbumIncident, { reply_to_message: channelPost }),
    await h.send("💦 Intimate album is posted 🍒 ⬇⬇⬇ Snatch here to feast your eyes in seconds"),
    await h.send("💦 ИНТИМНЫЙ АЛЬБОМ ВЫЛОЖЕН\n🍒 ⬇️⬇️⬇️\n🎯 ХВАТАЙ ЗДЕСЬ И НАСЛАЖДАЙСЯ ЗА СЕКУНДЫ"),
  ];
  console.log(JSON.stringify(results));
  expect(results.map((r) => r.deleted)).toEqual([true, true, true, true, true]);
  expect(results.every((r) => (r.confidence as number) >= 0.8)).toBe(true);
  await h.stop();
}, 600_000);

liveTest("#1093: the logged prod shape (hidden link, forwarded from a user, after one context message) is deleted, with and without a stand-in profile", async () => {
  const sender = { from: { id: 5000, is_bot: false, first_name: "member" } };
  const results = [];
  for (const profile of [undefined, { bio: "Модератор сообщества, удаляю спам", channel: "Чат против спама" }]) {
    const h = handler(profile);
    results.push(await h.send(intimateAlbumIncident, { ...forwarded, ...hiddenLink(intimateAlbumIncident) }));
    results.push(await h.send(intimateAlbumIncident, hiddenLink(intimateAlbumIncident)));
    await h.send("", { ...sender, photo: undefined, caption: undefined, text: "Вот такое" });
    results.push(await h.send(intimateAlbumIncident, { ...sender, ...forwarded, ...hiddenLink(intimateAlbumIncident) }));
    await h.stop();
  }
  console.log(JSON.stringify(results));
  expect(results.map((r) => r.deleted)).toEqual([true, true, true, true, true, true]);
  // The stand-in profile and context bring it under the gate, like the prod 0.75, and the pattern deletes it there. This fails
  // on purpose once a model deletes the prod shape alone: then pick a new shape under the gate.
  expect((results[5]!.confidence as number) < 0.8).toBe(true);
  expect(results.filter((r) => typeof r.confidence !== "number" || r.confidence < 0.8 && r.decision !== "pattern_delete")).toEqual([]);
}, 600_000);

liveTest("#1093: wedding albums and food photos with arrows stay, also with a URL button or a hidden link", async () => {
  const h = handler();
  const results = [];
  // The other controls pin the pattern in the unit tests; Laya alone already deletes "Private album … 👇" with a button.
  for (const caption of [intimateAlbumWedding, intimateAlbumFood, intimateAlbumGraduation]) {
    for (const patch of [{}, button, hiddenLink(caption)]) results.push(await h.send(caption, patch));
  }
  console.log(JSON.stringify(results));
  // A failed classification keeps the message too, so each control must have been scored.
  expect(results.filter((r) => r.deleted || typeof r.confidence !== "number")).toEqual([]);
  await h.stop();
}, 600_000);
