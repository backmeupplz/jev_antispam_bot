import type { AuditSnapshot } from "./audit-report";

// #1096: an album (Telegram media group) arrives as one message per item, and usually only one carries the caption. The uncaptioned
// items have no text, so they are skipped without a sender profile and nothing would tie them to a deleted caption.

type Item = { messageId: number; captioned: boolean; snapshot?: AuditSnapshot };
type Album = { at: number; deleted: boolean; items: Map<number, Item> };

/**
 * Per chat and actor, the album items Jev kept so far and the albums whose captioned item it decided to delete. Once a captioned
 * item goes, the actor's other items of that album go too: those kept earlier at once, later ones as they arrive. An album whose
 * captions are all kept is never touched. Bounded: a TTL on handling time (the gap is classification, retries included, not
 * Telegram's second or two between items), a cap on albums per actor and on actors (oldest out first).
 */
export class AlbumLinks {
  // `${chatId}:${actor}` -> media_group_id -> album
  private readonly actors = new Map<string, Map<string, Album>>();

  constructor(private readonly ttlMs = 5 * 60_000, private readonly maxPerActor = 10, private readonly maxActors = 5_000) {
    setInterval(() => this.prune(Date.now()), Math.min(ttlMs, 60_000)).unref();
  }

  /** The actor's album whose captioned item Jev decided to delete in the window: this item goes too. */
  linked(chatId: number, actor: string, group: string, now = Date.now()): boolean {
    const album = this.actors.get(`${chatId}:${actor}`)?.get(group);
    return Boolean(album?.deleted && now - album.at < this.ttlMs);
  }

  /** An album item kept for now (skipped or classified benign): it goes if a captioned item of its album is deleted in the window. */
  keep(chatId: number, actor: string, group: string, item: Item, now = Date.now()): void {
    const album = this.album(chatId, actor, group, now);
    album.items.set(item.messageId, item);
  }

  /**
   * Jev decided to delete these messages of `actor` in a chat (whether or not Telegram let it). `group` is the album of the current
   * message when it is a captioned item; a kept captioned item among `messageIds` marks its album too. The marked albums' other
   * kept items are returned once.
   */
  take(chatId: number, actor: string, messageIds: number[], group?: string, now = Date.now()): Item[] {
    if (group !== undefined) this.album(chatId, actor, group, now).deleted = true;
    const albums = this.actors.get(`${chatId}:${actor}`);
    if (!albums) return [];
    const ids = new Set(messageIds);
    const taken: Item[] = [];
    for (const album of albums.values()) {
      if (now - album.at >= this.ttlMs) continue;
      if (!album.deleted && [...album.items.values()].some(item => item.captioned && ids.has(item.messageId))) {
        album.deleted = true;
        album.at = now;
      }
      for (const [id, item] of album.items) {
        if (album.deleted && !ids.has(id)) taken.push(item);
        // Deleted on its own, or now with its album: no longer waiting.
        if (album.deleted || ids.has(id)) album.items.delete(id);
      }
    }
    return taken;
  }

  /** Entry counts, for tests of the bounds. */
  get size(): { actors: number; albums: number; items: number } {
    const albums = [...this.actors.values()].flatMap(m => [...m.values()]);
    return { actors: this.actors.size, albums: albums.length, items: albums.reduce((n, a) => n + a.items.size, 0) };
  }

  private album(chatId: number, actor: string, group: string, now: number): Album {
    const key = `${chatId}:${actor}`;
    let albums = this.actors.get(key);
    // Most recently used actor last, so the oldest goes first when there are too many.
    if (albums) this.actors.delete(key);
    else {
      albums = new Map();
      while (this.actors.size >= this.maxActors) this.actors.delete(this.actors.keys().next().value!);
    }
    this.actors.set(key, albums);
    let album = albums.get(group);
    if (!album || now - album.at >= this.ttlMs) album = { at: now, deleted: false, items: new Map() };
    albums.delete(group);
    albums.set(group, album);
    while (albums.size > this.maxPerActor) albums.delete(albums.keys().next().value!);
    album.at = now;
    return album;
  }

  private prune(now: number): void {
    for (const [key, albums] of this.actors) {
      for (const [group, album] of albums) if (now - album.at >= this.ttlMs) albums.delete(group);
      if (!albums.size) this.actors.delete(key);
    }
  }
}
