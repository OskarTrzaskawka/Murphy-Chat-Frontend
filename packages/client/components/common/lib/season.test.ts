import { describe, expect, it } from "vitest";

import { currentSeason, easterSunday } from "./season";

describe("seasons", () => {
  it("knows Easter", () => {
    expect(easterSunday(2026)).toEqual(new Date(2026, 3, 5));
    expect(easterSunday(2027)).toEqual(new Date(2027, 2, 28));
    expect(easterSunday(2038)).toEqual(new Date(2038, 3, 25));
  });

  it("finds the holiday that is going on", () => {
    expect(currentSeason(new Date(2026, 11, 17))).toBe("winter");
    expect(currentSeason(new Date(2027, 0, 7, 23))).toBe("winter");
    expect(currentSeason(new Date(2027, 0, 8))).toBeUndefined();
    expect(currentSeason(new Date(2027, 1, 14))).toBe("valentines");
    expect(currentSeason(new Date(2027, 2, 21))).toBe("easter");
    expect(currentSeason(new Date(2027, 2, 31))).toBeUndefined();
    expect(currentSeason(new Date(2027, 9, 31))).toBe("halloween");
    expect(currentSeason(new Date(2027, 6, 1))).toBeUndefined();
  });
});
