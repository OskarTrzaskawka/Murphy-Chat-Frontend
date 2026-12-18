import { expect, it } from "vitest";

import { fromLocalInput, toLocalInput } from "./planned";

it("keeps the time in the fields of a form", () => {
  const time = +new Date(2026, 11, 24, 18, 30);
  expect(toLocalInput(time)).toBe("2026-12-24T18:30");
  expect(fromLocalInput(toLocalInput(time))).toBe(time);
});
