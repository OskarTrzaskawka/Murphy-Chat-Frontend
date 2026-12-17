import { valentine } from "../themes/seasons";
import type { Decoration } from "./kit";
import { dice, many, move, outline, put, stroke } from "./kit";
import { reuse } from "./reuse";

/** A ribbon of hearts, roses at the feet and a heart that beats */
export const draw: Decoration = (id, radius) => {
  const use = reuse(id);
  const roll = dice(14);
  const hero = use(valentine.hero);
  // only the flower, its stem and leaf come first
  const rose = use(valentine.side.replace(/^(?:<path[^>]*>\s*){2}/, ""));
  const bits = valentine.bits.map(use);
  const place = (
    u: number,
    out: number,
    size: number,
    turn: number,
    part: string,
  ) => {
    const [x, y] = outline(radius, u, out);
    return put(x, y, turn, size, part);
  };
  const ribbon = (phase: number) =>
    `M${Array.from({ length: 81 }, (_, i) =>
      outline(radius, 0.12 + (i / 80) * 0.76, Math.sin(i * 0.45 + phase) * 0.9)
        .map((value) => value.toFixed(2))
        .join(" "),
    ).join("L")}`;

  return `<defs>${use(valentine.defs)}</defs>${stroke(ribbon(0), "#8a1238", 1.3)}${stroke(ribbon(0), "#ff6b93", 0.85)}${stroke(ribbon(3.1), "#8a1238", 1.1)}${stroke(ribbon(3.1), "#ffd0de", 0.7)}
${many(15, (i) => place(0.15 + i * 0.05, roll(0.2, 1), i % 3 ? 0.34 : 0.48, roll(-25, 25), move("wave", bits[i % 2 ? 0 : 2], 3, i)))}
${place(0.4, 0.6, 0.95, 20, rose)}${place(0.6, 0.6, 0.95, -20, rose)}${place(0.45, 0.4, 1.1, 8, rose)}${place(0.55, 0.4, 1.1, -8, rose)}${place(0.5, 0.2, 1.05, 0, rose)}
${put(27.5, 1.6, 14, 1.15, hero)}${put(22, -2.4, -14, 0.5, hero)}
${many(7, (i) => put([-3, 2, 35, 33.5, 6, -2, 29][i], [8, -2, 12, 19, 5, 17, 9][i], roll(-20, 20), roll(0.28, 0.45), move("bubble", bits[i % 2 ? 2 : 0], 4 + i * 0.5, i * 1.3)))}`;
};
