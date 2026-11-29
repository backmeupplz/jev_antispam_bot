import { expect, test } from "bun:test";
import { AlbumLinks } from "./album";

test("album links expire with the window and stay bounded (#1096)", () => {
  const albums = new AlbumLinks(1_000, 2, 2);
  albums.keep(1, "user:1", "a", { messageId: 10, captioned: false }, 0);
  // Past the window, a deleted caption takes nothing and marks only a fresh album.
  expect(albums.take(1, "user:1", [11], "a", 1_000)).toEqual([]);
  expect(albums.linked(1, "user:1", "a", 1_500)).toBe(true);
  expect(albums.linked(1, "user:1", "a", 2_000)).toBe(false);
  // Another chat or actor is never linked.
  expect(albums.linked(2, "user:1", "a", 1_500)).toBe(false);
  expect(albums.linked(1, "user:2", "a", 1_500)).toBe(false);
  // At most two albums per actor and two actors, oldest out first.
  for (const group of ["b", "c", "d"]) albums.keep(1, "user:1", group, { messageId: 20, captioned: false }, 3_000);
  expect(albums.size).toEqual({ actors: 1, albums: 2, items: 2 });
  albums.keep(1, "user:2", "a", { messageId: 30, captioned: false }, 3_000);
  albums.keep(1, "user:3", "a", { messageId: 40, captioned: false }, 3_000);
  expect(albums.size).toEqual({ actors: 2, albums: 2, items: 2 });
});
