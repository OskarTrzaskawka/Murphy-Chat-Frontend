import { expect, test, vi } from "vitest";

import { Emitter } from "./Emitter";

type Events = { ping: [n: number]; pong: [] };

test("calls listeners in order until they are removed", () => {
  const emitter = new Emitter<Events>();
  const calls: string[] = [];
  const first = (n: number) => calls.push(`a${n}`);
  emitter.on("ping", first).addListener("ping", (n) => calls.push(`b${n}`));

  expect(emitter.emit("ping", 1)).toBe(true);
  emitter.removeListener("ping", first);
  emitter.emit("ping", 2);

  expect(calls).toEqual(["a1", "b1", "b2"]);
  expect(emitter.listenerCount("ping")).toBe(1);
});

test("a listener can remove itself while the event is running", () => {
  const emitter = new Emitter<Events>();
  const last = vi.fn();
  const once = () => emitter.off("pong", once);
  emitter.on("pong", once).on("pong", last);

  emitter.emit("pong");
  emitter.emit("pong");

  expect(last).toHaveBeenCalledTimes(2);
  expect(emitter.listenerCount("pong")).toBe(1);
});

test("forgets every listener", () => {
  const emitter = new Emitter<Events>();
  emitter.on("pong", vi.fn()).on("ping", vi.fn());
  emitter.removeAllListeners();
  expect(emitter.emit("pong")).toBe(false);
  expect(emitter.emit("ping", 1)).toBe(false);
});
