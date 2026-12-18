import { expect, it } from "vitest";

import { lastActivity, threadsInList } from "./threads";

const DAY = 24 * 60 * 60_000;
const now = 1_800_000_000_000;

/** Beginning of an id that was made at some time */
function idAt(time: number) {
  let id = "";
  for (let i = 0; i < 10; i++) {
    id = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[time % 32] + id;
    time = Math.floor(time / 32);
  }
  return id + "0000000000000000";
}

const thread = (age: number, author = "other", closed_by?: string) => ({
  id: idAt(now - age),
  thread: { channel: "parent", author, closed_by },
  mentions: new Set(),
});

const list = (
  threads: ReturnType<typeof thread>[],
  isForum = false,
  current?: string,
) =>
  threadsInList(
    {
      id: "parent",
      isForum,
      server: { threads, member: { id: { user: "me" } } },
    } as never,
    current,
    now,
  ).map(({ id }) => id);

it("knows when a thread was last active", () => {
  expect(lastActivity(thread(DAY) as never)).toBe(now - DAY);
});

it("lists a few recent threads, the newest first", () => {
  const old = thread(4 * DAY);
  const recent = thread(DAY);
  const newest = thread(1_000);
  expect(list([old, recent, newest])).toEqual([newest.id, recent.id]);
  expect(list([old, recent], false, old.id)).toEqual([recent.id, old.id]);
  expect(list([thread(1_000, "other", "staff")])).toEqual([]);
  expect(
    list(Array.from({ length: 9 }, (_, i) => thread(1_000 + i))),
  ).toHaveLength(5);
});

it("only lists own posts of a forum", () => {
  const own = thread(2_000, "me");
  expect(list([thread(1_000), own], true)).toEqual([own.id]);
});
