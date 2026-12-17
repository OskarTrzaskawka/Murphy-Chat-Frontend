import { describe, expect, it } from "vitest";

import { parseTime } from "./parseTime";

// Thursday, half past ten in the morning
const now = new Date(2026, 11, 17, 10, 30);
const times = (text: string) =>
  parseTime(text, now).map((time) =>
    [
      time.getDate(),
      time.getMonth() + 1,
      time.getFullYear(),
      time.getHours(),
      time.getMinutes(),
    ].join(" "),
  );

describe("time that somebody writes", () => {
  it.each([
    ["", ["17 12 2026 10 30"]],
    // whichever comes first
    ["7", ["17 12 2026 19 0", "18 12 2026 7 0"]],
    ["11", ["17 12 2026 11 0", "17 12 2026 23 0"]],
    ["19", ["17 12 2026 19 0"]],
    ["07:15", ["18 12 2026 7 15"]],
    ["19:30", ["17 12 2026 19 30"]],
    ["7.30", ["17 12 2026 19 30", "18 12 2026 7 30"]],
    ["8pm", ["17 12 2026 20 0"]],
    ["12 am", ["18 12 2026 0 0"]],
    ["jutro 18", ["18 12 2026 18 0"]],
    ["tomorrow at 8:05 pm", ["18 12 2026 20 5"]],
    ["jutro", ["18 12 2026 10 30"]],
    ["za 2h", ["17 12 2026 12 30"]],
    ["in 3 days", ["20 12 2026 10 30"]],
    ["za 10 min", ["17 12 2026 10 40"]],
    ["24.12 18:00", ["24 12 2026 18 0"]],
    ["1.1 0:00", ["1 1 2027 0 0"]],
    ["24.12.2027 18", ["24 12 2027 18 0"]],
  ])("%j", (text, expected) => {
    expect(times(text)).toEqual(expected);
  });

  it.each(["abc", "25", "19:75", "31.2 10", "13 pm", "za 3 xyz"])(
    "doesn't guess at %j",
    (text) => {
      expect(times(text)).toEqual([]);
    },
  );
});
