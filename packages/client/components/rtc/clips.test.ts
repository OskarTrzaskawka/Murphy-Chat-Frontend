import { describe, expect, it } from "vitest";

import { clipStart } from "./clips";

const packets = Array.from({ length: 10 }, (_, i) => ({
  time: i,
  key: i % 4 === 1,
}));

describe("clips", () => {
  it("starts with a picture that stands on its own", () => {
    // pictures 1, 5 and 9 do
    expect(clipStart(packets, 6)).toBe(5);
    expect(clipStart(packets, 5)).toBe(5);
    expect(clipStart(packets, 100)).toBe(9);
  });

  it("takes everything if the recording is shorter", () => {
    expect(clipStart(packets, -5)).toBe(1);
    expect(clipStart([], 0)).toBe(-1);
  });
});
