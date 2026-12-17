import { jungle } from "../themes/nature";
import type { Decoration } from "./kit";
import { dice, many, move, outline, outward, put, stroke } from "./kit";
import { reuse } from "./reuse";

/** Vines with large leaves, a parrot on top and fireflies */
export const draw: Decoration = (id, radius) => {
  const use = reuse(id);
  const roll = dice(63);
  const [parrot, flower] = [use(jungle.hero), use(jungle.side)];
  const bits = jungle.bits.map(use);
  const vine = `M${Array.from({ length: 91 }, (_, i) =>
    outline(radius, 0.1 + (i / 90) * 0.8, 0.4 + Math.sin(i * 0.5) * 0.7)
      .map((value) => value.toFixed(2))
      .join(" "),
  ).join("L")}`;
  const leaf = (u: number, size: number, lean: number, kind: number) => {
    const [x, y] = outline(radius, u, -0.3);
    return put(
      x,
      y,
      outward(radius, u) + lean,
      size,
      move(
        "sway",
        `<g transform="translate(0 -4.500)">${bits[kind]}</g>`,
        4 + (u % 0.1) * 20,
        u * 30,
      ),
    );
  };
  const [px, py] = outline(radius, 0.1, 0);

  return `<defs>${use(jungle.defs)}</defs>${many(17, (i) => leaf(0.17 + i * 0.041, 0.62 + (i % 3) * 0.14, i % 2 ? 24 : -24, 0))}${stroke(vine, "#0c2a1c", 1.4)}${stroke(vine, "#2f8a4e", 0.8)}${stroke(vine, "#a8e08a", 0.25)}${many(14, (i) => leaf(0.2 + i * 0.046, 0.42 + (i % 2) * 0.14, i % 2 ? -38 : 38, 2))}
${[0.33, 0.45, 0.56, 0.68]
  .map((u, i) => {
    const [x, y] = outline(radius, u, 0.2);
    return put(x, y, i * 40, 0.56 + (i % 2) * 0.16, move("wave", flower, 4, i));
  })
  .join("")}${put(px, py - 3.4, 6, 0.98, move("float", parrot, 3.5))}
${many(8, (i) => put(roll(-4, 36), roll(-3, 30), 0, 0.5, move("flutter", bits[1], 6 + i, i * 1.4)))}`;
};
