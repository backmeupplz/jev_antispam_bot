import { expect, test } from "bun:test";
import { Bot } from "grammy";
import type { Message, Update, UserFromGetMe } from "grammy/types";
import { registerBotHandlers } from "./bot";
import { APPROVED_MODEL } from "./policy";
import { JevSpamClassifier } from "./spam";
import { AsyncStatsBuffer } from "./stats";
import { memberInvite, memberPosts, signalsAd as ad } from "./fixtures/known-spam";

// #1219 on the approved Laya endpoint at the unchanged 0.80 gate, through the real handlers with Telegram mocked (destination previews
// unavailable, as for a private invite with no public page).
// RUN_LIVE_LAYA=1 JEV_URL=http://127.0.0.1:8811/v1/systemone [LAYA_API_KEY=…] bun test src/known-spam.live.test.ts
const url = process.env.JEV_URL;
const liveTest = process.env.RUN_LIVE_LAYA === "1" && url ? test : test.skip;
const groups = [-1002, -1003, -1004].map((id) => ({ id, type: "supergroup" as const, title: "Synthetic discussion" }));
const botInfo = { id: 99, is_bot: true, first_name: "Moderator", username: "moderator_bot" } as UserFromGetMe;
const history = ["Guten Morgen zusammen, weiß jemand, ob der Bäcker am Markt heute offen hat?",
  "Danke für den Tipp mit dem Kinderarzt, wir waren gestern da, sehr nett.", "Hat jemand noch einen Fahrradanhänger zu verleihen fürs Wochenende?"];

function handler() {
  const bot = new Bot("123:local-test-only", { botInfo });
  const logs: Record<string, unknown>[] = [];
  const deletes: number[] = [];
  const logger = { info: (line: string) => { logs.push(JSON.parse(line)); }, error: (line: string) => { logs.push(JSON.parse(line)); } };
  bot.api.config.use(async (_prev, method, payload) => {
    const p = payload as { chat_id?: number; user_id?: number; message_id?: number };
    if (method === "getChatAdministrators") return { ok: true, result: [] } as never;
    if (method === "getChatMember") return { ok: true, result: { status: "member", user: { id: p.user_id, is_bot: false, first_name: "m" } } } as never;
    if (method === "getChat") return { ok: true, result: { id: p.chat_id, type: "private", first_name: "member", accent_color_id: 0, max_reaction_count: 1, accepted_gift_types: {} } } as never;
    if (method === "deleteMessage") deletes.push(p.message_id!);
    return { ok: true, result: true } as never;
  });
  const stats = new AsyncStatsBuffer({ writeBatch: async () => {}, close: async () => {} }, { autoStart: false, logger });
  registerBotHandlers(bot, { model: APPROVED_MODEL, stats, logger, spamThreshold: 0.8,
    previewRequest: async () => ({ status: 404, headers: {}, body: "" }),
    classifier: new JevSpamClassifier(process.env.LAYA_API_KEY ?? "", { model: APPROVED_MODEL, threshold: 0.8, timeoutMs: 60_000, url }) });
  let id = 0;
  const send = async (from: number, text: string, chat = groups[0]!) => {
    const message = { message_id: ++id, date: Math.floor(Date.now() / 1000), chat, from: { id: from, is_bot: false, first_name: "member" }, text } as Message;
    await bot.handleUpdate({ update_id: id, message: JSON.parse(JSON.stringify(message)) } as Update);
    const analyzed = logs.find((log) => log.event === "message_analyzed" && log.messageId === id);
    const removed = logs.find((log) => log.event === "spam_deleted" && log.messageId === id);
    return { id, confidence: analyzed?.confidence as number, rule: removed?.rule as string | undefined, deleted: deletes.includes(id) };
  };
  return { send, logs, stats };
}

liveTest("#1219 the ad confirmed on its own goes again from an account whose history lowers its score", async () => {
  const h = handler();
  const seed = await h.send(1, ad);
  for (const text of history) await h.send(2, text, groups[1]);
  // Telegram shows nothing for the invite here, so it stays literal text: the copy carries the same one.
  const copy = await h.send(2, ad, groups[1]);
  console.log(JSON.stringify({ seed, copy }));
  expect(seed).toMatchObject({ deleted: true, rule: "model" });
  expect(copy.confidence).toBeLessThan(0.8);
  expect(copy).toMatchObject({ deleted: true, rule: "known_spam_copy" });
  await h.stats.stop();
}, 300_000);

liveTest("#1219 a member's post is kept after the model confirms a hook wrapped around it", async () => {
  const h = handler();
  const results = [];
  for (const [index, plain] of memberPosts.entries()) {
    const post = `${plain} ${memberInvite}`;
    const words = post.split(" ");
    const mid = Math.floor(words.length / 2);
    const wrapper = await h.send(100 + index, [...words.slice(0, mid), "earn $ - DM me 👈", ...words.slice(mid + 1)].join(" "));
    const repost = await h.send(200 + index, post, groups[2]);
    results.push({ wrapper, repost });
  }
  console.log(JSON.stringify(results.map(({ wrapper, repost }) => [wrapper.confidence, repost.confidence, repost.rule ?? null])));
  for (const { repost } of results) expect(repost.rule).not.toBe("known_spam_copy");
  await h.stats.stop();
}, 300_000);
