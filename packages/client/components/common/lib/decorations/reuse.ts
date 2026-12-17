/** Moves of the profile sets and what they are called around avatars */
const MOVES: Record<string, string> = {
  flap: "flap",
  flap2: "sway",
  beat: "breathe",
  bob: "float",
  drift: "swim",
  turn: "turn",
  glow: "glow",
  flash: "flash",
  lick: "lick",
  blink: "blink",
  wag: "wag",
};

/**
 * Parts from the profile sets, for use in a picture that goes into the page.
 * There ids have to be unique and the moves have other names.
 */
export const reuse = (id: string) => (part: string) =>
  part
    .replace(/id="(\w+)"/g, `id="${id}$1"`)
    .replace(/url\(#(\w+)\)/g, `url(#${id}$1)`)
    .replace(/class="(\w+)"/g, (_, kind) => `class="deco-${MOVES[kind]}"`);
