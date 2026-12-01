import { expect, test } from "bun:test";
import { KnownSpam } from "./known-spam";
import type { ModerationMessage } from "./spam";
import type { DestinationPreview } from "./telegram-preview";
import { hooks, memberInvite, memberPosts, tipIncident } from "./fixtures/known-spam";

const message = (text: string, destinationPreviews?: DestinationPreview[]): ModerationMessage =>
  ({ text, embeddedLinks: [], isForwarded: false, ...(destinationPreviews ? { destinationPreviews } : {}) });
const seedUrl = "https://t.me/+Qx7LmN2pRs8kZTFi";
const rotated = "https://t.me/+Zq81mVt0LkWe33aB";
const shown = (url: string, title = "💰 Crypto Signals VIP", description: string | undefined = "Earn daily with our free signals"): DestinationPreview =>
  ({ url, status: "available", title, ...(description ? { description } : {}) });
// Both invites lead to destinations Telegram shows alike, as for a campaign rotating invites to one channel (or a clone of a group).
const previews = [shown(seedUrl), shown(rotated)];
const seeded = (...texts: (string | ModerationMessage)[]) => {
  const known = new KnownSpam();
  for (const text of texts) expect(known.remember(typeof text === "string" ? message(text, previews) : text, 0)).toBe(true);
  return known;
};

test("the same text from another account goes whatever its case, spacing or joiners", () => {
  const known = seeded(tipIncident);
  for (const copy of [
    tipIncident,
    tipIncident.toUpperCase(),
    tipIncident.replace("\n\n", "  ").replaceAll(" ", "  "),
    tipIncident.replace("Link", "L\u200Dink").replace("!", "!\uFE0F"),
  ]) expect(known.copies(message(copy, previews), 1)).toBe(true);
  // Any other character makes it another text: left to the model.
  for (const other of [
    tipIncident.replace("Kollegen", "Freunde"),
    tipIncident.replace("später noch", "später"),
    tipIncident.replace("wärmstens", "warmstens"),
    tipIncident.replaceAll(",", ""),
    tipIncident.replace("!", "!!"),
    `Vorsicht, Spam: ${tipIncident}`,
    `${tipIncident} 🙏`,
    tipIncident.replace(seedUrl, "https://t.me/someone_else"),
    // Another invite, even to a destination Telegram shows alike: it may be a clone of a member's group.
    tipIncident.replace(seedUrl, rotated),
    tipIncident.replace(seedUrl, "t.me/joinchat/AAAAAEm3Xq0Lk9WzN2pRs8"),
  ]) expect(known.copies(message(other, previews), 1)).toBe(false);
});

// #1201: a scammer wraps a member's own post in a hook, inserted or swapped in, with or without a contact, and the model confirms the
// wrapper. The member's untouched post (and the same post with another real invite to a destination shown alike) must never be a copy.
test("a member's post is never a copy of a hook wrapped around it", () => {
  let remembered = 0, wrappers = 0;
  for (const plain of memberPosts) {
    const post = `${plain} ${memberInvite}`;
    const words = post.split(" ");
    const mid = Math.floor(words.length / 2);
    // The member's group shown exactly like the scammer's: only the token differs.
    const both = [shown(memberInvite), shown(rotated)];
    const placements = (hook: string) => [
      `${hook}\n\n${post}`,
      `${post}\n${hook}`,
      [...words.slice(0, mid), hook, ...words.slice(mid)].join(" "),
      [...words.slice(0, mid), hook, ...words.slice(mid + 1)].join(" "),
      post.replace(memberInvite, hook),
      post.replace(memberInvite, `${rotated} ${hook}`),
    ];
    // Punctuation that makes a contact of the member's own words: "Oak Street" → "@OakStreet", "Oak.Street", "Oak_Street".
    const merges = ["@", ".", "_", "/"].flatMap((glue) => [
      [...words.slice(0, mid - 1), `${words[mid - 1]}${glue}${words[mid]}`, ...words.slice(mid + 1)].join(" "),
      [...words.slice(0, mid), `${glue}${words[mid]}`, ...words.slice(mid + 1)].join(" "),
    ]);
    for (const wrapper of [...hooks.flatMap(placements), ...merges]) {
      const known = new KnownSpam();
      wrappers++;
      if (known.remember(message(wrapper, both), 0)) remembered++;
      expect(known.copies(message(post, both), 1)).toBe(false);
      expect(known.copies(message(post.replace(memberInvite, rotated), both), 1)).toBe(false);
    }
  }
  expect(wrappers).toBe(memberPosts.length * (hooks.length * 6 + 8));
  // Only a wrapper that swapped out the member's invite for a hook with no contact points nowhere and is not remembered.
  expect(remembered).toBeGreaterThan(wrappers * 0.9);
});

// #1219 review: a scammer swaps only the member's invite for one to a clone of the member's group, shown with the same title and
// description, and the model confirms it. The member's own post is another text.
test("a member's post is never a copy of itself with only the invite swapped", () => {
  for (const plain of memberPosts) {
    const post = `${plain} ${memberInvite}`;
    const known = seeded(message(post.replace(memberInvite, rotated), [shown(memberInvite), shown(rotated)]));
    expect(known.copies(message(post, [shown(memberInvite), shown(rotated)]), 1)).toBe(false);
  }
});

test("the same invite matches whether or not Telegram showed its destination", () => {
  for (const [seed, copy] of [[previews, [{ url: seedUrl, status: "unavailable" as const }]], [[{ url: seedUrl, status: "unavailable" as const }], previews]]) {
    expect(seeded(message(tipIncident, seed)).copies(message(tipIncident, copy), 1)).toBe(true);
  }
});

test("only a long enough text that points somewhere is remembered", () => {
  const known = new KnownSpam();
  // The destination's words don't count towards the length.
  expect(known.remember(message(`Join now ${seedUrl} 🔥`, [shown(seedUrl, "x".repeat(100), "y".repeat(100))]), 0)).toBe(false);
  const noFunnel = "Ich lasse das mal hier, ich kann es nur wärmstens empfehlen! Dieser Kanal war für mich unglaublich hilfreich. Schreibt mir privat!";
  expect(known.remember(message(noFunnel), 0)).toBe(false);
  expect(known.copies(message(noFunnel), 1)).toBe(false);
  for (const funnel of ["@easy_cash_bot", "https://example.com/x", "www.example.com", "tg://resolve?domain=x", "t.me/easy"]) {
    expect(known.remember(message(`${noFunnel} ${funnel}`), 0)).toBe(true);
  }
});

test("a known text is forgotten after 24 hours since its last confirmation, and the oldest goes past the cap", () => {
  const known = new KnownSpam(24 * 3_600_000, 2);
  known.remember(message(tipIncident), 0);
  expect(known.copies(message(tipIncident), 24 * 3_600_000 - 1)).toBe(true);
  expect(known.copies(message(tipIncident), 24 * 3_600_000)).toBe(false);
  known.remember(message(tipIncident), 10);
  expect(known.copies(message(tipIncident), 24 * 3_600_000 + 9)).toBe(true);
  const [a, b] = memberPosts.slice(0, 2).map((post) => `${post} ${memberInvite}`);
  known.remember(message(a!), 20);
  known.remember(message(tipIncident), 30);
  known.remember(message(b!), 40);
  expect([tipIncident, a!, b!].map((text) => known.copies(message(text), 50))).toEqual([true, false, true]);
});
