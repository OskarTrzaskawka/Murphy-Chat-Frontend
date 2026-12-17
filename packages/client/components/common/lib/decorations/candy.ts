import { candy } from "../themes/fun";
import type { Decoration, Point } from "./kit";
import {
  curve,
  dice,
  edge,
  linear,
  many,
  move,
  n,
  oval,
  path,
  put,
  stroke,
} from "./kit";
import { reuse } from "./reuse";

/** Icing that runs down from the top, with sweets on it and around */
export const draw: Decoration = (id, radius) => {
  const use = reuse(id);
  const roll = dice(52);
  const [lolly, cupcake] = [use(candy.hero), use(candy.side)];
  const bits = candy.bits.map(use);
  const top = (x: number) =>
    edge(radius, Math.min(31.9, Math.max(0.1, x)), true);

  const upper = Array.from({ length: 21 }, (_, i): Point => {
    const x = -0.6 + i * 1.66;
    return [x, top(x) - 1.6 - Math.sin((i / 20) * Math.PI) * 0.8];
  });
  // drops of icing, each one ends round
  let drips = `L${n(upper[20][0])} ${n(upper[20][1] + 3)}`;
  for (let i = 0; i < 10; i++) {
    const x = 32.6 - i * 3.32;
    const long = [3.4, 5.6, 2.6, 4.2, 2.2, 3.2, 2, 4.6, 6.2, 3.6][i];
    const y = top(x - 1.66);
    drips += `C${n(x)} ${n(y + long + 1.6)} ${n(x - 2.1)} ${n(y + long + 1.6)} ${n(x - 2.1)} ${n(y + long - 0.6)}Q${n(x - 2.7)} ${n(y + 1.2)} ${n(x - 3.32)} ${n(top(x - 3.32) + 1.5)}`;
  }
  const colours = ["#ff5e8a", "#3fc9ff", "#ffc933", "#8a6bff", "#37d67a"];

  return `<defs>${use(candy.defs)}${linear(`${id}ice`, ["#ffe3f0", "#ff9ac8", "#f0609e"])}</defs>
${path(`${curve(upper)}${drips}Z`, `url(#${id}ice)`, 'stroke="#c8387a" stroke-width=".25" stroke-linejoin="round"')}${stroke(curve(upper.slice(2, 19).map(([x, y]): Point => [x, y + 0.7])), "#fff", 0.6, 'stroke-opacity=".8"')}
${many(26, (i) => {
  const x = roll(1.5, 30.5);
  return put(
    x,
    top(x) + roll(-1.2, 1),
    roll(0, 180),
    1,
    `<rect x="-.65" y="-.2" width="1.300" height=".4" rx=".2" fill="${colours[i % 5]}"/>`,
  );
})}
${put(26.4, top(26) - 2.6, 18, 0.92, move("sway", lolly, 4))}${put(21.6, top(21) - 3.4, -6, 0.6, move("sway", lolly, 5, 2))}${put(6.4, top(6.4) - 3, -10, 0.85, cupcake)}${oval(12, top(12) - 2.5, 1.2, 1.2, "#e0303e")}${stroke(`M12 ${n(top(12) - 3.6)}Q12.500 ${n(top(12) - 5.5)} 14 ${n(top(12) - 5.8)}`, "#4d9a4a", 0.3)}
${many(13, (i) => {
  const x = 3.6 + i * 2.07;
  return put(
    x,
    edge(radius, x) + 0.5 + (i % 2) * 0.5,
    roll(-40, 40),
    0.46 + (i % 3) * 0.06,
    move("wave", bits[i % bits.length], 3, i),
  );
})}
${put(-1.4, 22, 20, 0.55, move("float", bits[1], 4, 1))}${put(33.4, 20, -20, 0.6, move("float", bits[3], 5, 2))}`;
};
