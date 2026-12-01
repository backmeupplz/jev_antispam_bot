import { createHash } from "node:crypto";
import type { ModerationMessage } from "./spam";

// #1219: texts the model confirmed as spam on their own lately, so the same text from another account or chat goes too, even when that
// account's history, bio or reply lowers the model's score (live: of 16 invite ads the model deletes on their own, 10 drop to 0.47–0.77
// with three kept messages of the sender's, and 7 to 0.66–0.77 with a benign bio). A copy must be the same text: only case, runs of
// spacing and invisible joiners may change. A reworded copy is no copy. #1201 showed why: to any similarity
// measure, a member's own post that a scammer wrapped in a hook (a phrase inserted or swapped in, with or without a contact) looks exactly
// like a rewording of the wrapper, so its plain repost would go too. With equality, any hook changes the text, so a post without it never
// matches. Nothing the model reads is dropped but joiners and variation selectors: punctuation, marks and symbols all count ("Oak Street"
// → "@OakStreet" is another text).
export const KNOWN_SPAM_MIN_CHARS = 60;

// A private invite's token doesn't count towards the minimum length: it is random, not words.
const INVITE = /(?:https?:\/\/)?(?:t|telegram)\.me\/(?:\+|joinchat\/)[\w-]+/giu;
// Case, runs of spacing and invisible joiners or variation selectors; every other character is kept as it is.
const fold = (text: string) => text.normalize("NFC").replace(/[\uFE0E\uFE0F\u200B-\u200D\u2060]/gu, "").replace(/\s+/gu, " ").trim().toLowerCase();
// A text points somewhere: a link, an invite or a handle. Spam without one has no funnel, and a chain text or a warning
// without one is what members repost most.
const FUNNEL = /https?:\/\/|www\.|tg:\/\/|(?:t|telegram)\.me\/|@[\p{L}\p{N}_]{4,}/iu;

// The text's key. Invites are literal text: a scammer who swaps only the invite in a member's post for one to a clone of the member's
// group (same title and description) would otherwise make the member's own post a copy, and nothing tells a clone from a campaign
// rotating its invites.
function key(message: ModerationMessage): string | undefined {
  if ([...fold(message.text.replace(INVITE, ""))].length < KNOWN_SPAM_MIN_CHARS) return;
  return createHash("sha256").update(fold(message.text)).digest("base64");
}

// ponytail: in-memory per process, lost on restart and deploy; a PostgreSQL table if one process stops being enough.
export class KnownSpam {
  // key -> when it was last confirmed, oldest first.
  private readonly keys = new Map<string, number>();
  constructor(private readonly ttlMs = 24 * 3_600_000, private readonly capacity = 10_000) {}

  // A text the model confirmed as spam on its own, without the sender's history, profile, a reply or quote, hidden links or buttons.
  remember(message: ModerationMessage, now = Date.now()): boolean {
    const known = FUNNEL.test(message.text) ? key(message) : undefined;
    if (!known) return false;
    this.keys.delete(known);
    this.keys.set(known, now);
    for (const [oldest, at] of this.keys) {
      if (now - at < this.ttlMs && this.keys.size <= this.capacity) break;
      this.keys.delete(oldest);
    }
    return true;
  }

  copies(message: ModerationMessage, now = Date.now()): boolean {
    const known = key(message);
    const at = known === undefined ? undefined : this.keys.get(known);
    return at !== undefined && now - at < this.ttlMs;
  }
}
