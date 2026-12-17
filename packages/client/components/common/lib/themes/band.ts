import type { Theme } from "./kit";

/**
 * Band around a profile: a picture of 120 by 120 that CSS cuts into nine parts,
 * so that it fits a profile of any height
 */
const MARGIN = 15;
const RADIUS = 40 - MARGIN;

/** Point on the rounded square, `u` goes once around in eight steps */
function at(u: number, out = 0): [number, number] {
  const step = Math.floor(u) % 8;
  const t = u - Math.floor(u);
  let x: number, y: number;
  if (step % 2 === 0) [x, y] = [40 + 40 * t, MARGIN - out];
  else {
    const angle = (t * Math.PI) / 2;
    x = 80 + Math.sin(angle) * (RADIUS + out);
    y = 40 - Math.cos(angle) * (RADIUS + out);
  }
  for (let turn = 0; turn < Math.floor(step / 2); turn++) [x, y] = [120 - y, x];
  return [x, y];
}

const round = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Line all the way around that waves in and out */
function strand(size: number, phase: number, waves = 1) {
  const points: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const u = (i / 160) * 8;
    points.push(
      round(at(u % 8, Math.sin((u * waves + phase) * Math.PI * 2) * size)),
    );
  }
  return `M${points.join("L")}Z`;
}

/** Spikes, leaves or flames along the outside */
function spikes(
  count: number,
  length: (index: number) => number,
  width: number,
  shift = 0,
) {
  return Array.from({ length: count * 8 }, (_, i) => {
    const u = ((i + shift) / count) % 8;
    const half = width / 80;
    const tip = length(i % count);
    return `M${round(at((u - half + 8) % 8))}Q${round(at(u, tip * 0.4))} ${round(at((u + half * 0.3) % 8, tip))}Q${round(at((u + half * 0.7) % 8, tip * 0.4))} ${round(at((u + half) % 8))}Z`;
  }).join("");
}

const dots = (count: number, size: number, out: number, shift = 0) =>
  Array.from({ length: count * 8 }, (_, i) => {
    const [x, y] = at(((i + shift) / count) % 8, out);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}"/>`;
  }).join("");

const line = (d: string, colour: string, width: number, rest = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${rest}/>`;

type Draw = (edge: string, body: string, shine: string) => string;

const STYLES: Record<Theme["style"], Draw> = {
  vine: (edge, body, shine) =>
    `<path d="${spikes(4, (i) => [8, 5, 9, 6][i], 5, 0.4)}" fill="${body}" stroke="${edge}" stroke-width=".4"/><path d="${spikes(3, (i) => [-6, -4, -7][i], 5)}" fill="${body}" stroke="${edge}" stroke-width=".4"/>${line(strand(3.2, 0), edge, 5.4)}${line(strand(3.2, 0), body, 3.2)}${line(strand(2.9, 0.02), shine, 0.8)}${line(strand(3.2, 0.5), edge, 4.6)}${line(strand(3.2, 0.5), body, 2.6)}${line(strand(2.9, 0.52), shine, 0.6)}`,
  rope: (edge, body, shine) =>
    `${line(strand(2.6, 0, 2), edge, 6)}${line(strand(2.6, 0, 2), body, 4)}${line(strand(2.6, 0.5, 2), edge, 5.4)}${line(strand(2.6, 0.5, 2), shine, 3.4)}${line(strand(2.2, 0.03, 2), "#fff", 0.7, 'stroke-opacity=".7"')}`,
  ice: (edge, body, shine) =>
    `<path d="${spikes(5, (i) => [10, 5, 13, 6, 8][i], 6)}" fill="${body}" stroke="${shine}" stroke-width=".6"/><path d="${spikes(4, (i) => [-7, -4, -9, -5][i], 6, 0.5)}" fill="${body}" fill-opacity=".85" stroke="${shine}" stroke-width=".4"/>${line(strand(0.6, 0, 2), edge, 5.5)}${line(strand(0.6, 0, 2), shine, 3.4)}`,
  metal: (edge, body, shine) =>
    `${line(strand(0, 0), edge, 9)}${line(strand(0, 0), body, 6.4)}${line(strand(1.5, 0), shine, 0.9)}<g fill="${shine}" stroke="${edge}" stroke-width=".7">${dots(3, 1.9, 0, 0.5)}</g>${line(strand(5.6, 0, 2), edge, 1.8)}${line(strand(5.6, 0, 2), body, 1)}`,
  wire: (edge, body, shine) =>
    `${line(strand(0, 0), body, 9, 'stroke-opacity=".16"')}${line(strand(0, 0), edge, 5.4)}${line(strand(0, 0), body, 2.6)}${line(strand(0, 0), shine, 0.9)}${line(strand(4.6, 0, 1), body, 0.8, 'stroke-opacity=".7"')}<g fill="${shine}">${dots(2, 1.1, 4.6, 0.5)}</g>`,
  cloud: (edge, body, shine) =>
    `<g fill="${edge}">${dots(4, 5.6, -0.5)}</g><g fill="${body}">${dots(4, 4.7, 0.8, 0.1)}${dots(4, 3, 4, 0.5)}</g><g fill="${shine}" fill-opacity=".7">${dots(2, 0.9, 6, 0.3)}</g>`,
  flame: (edge, body, shine) =>
    `<path d="${spikes(4, (i) => [13, 8, 15, 9][i], 14)}" fill="${edge}"/><path d="${spikes(5, (i) => [10, 12, 7, 11, 8][i], 10, 0.3)}" fill="${body}"/><path d="${spikes(4, (i) => [7, 4, 8, 5][i], 8)}" fill="${shine}"/>${line(strand(0, 0), edge, 4.6)}${line(strand(0, 0), body, 1.4)}`,
  candy: (edge, body, shine) =>
    `${line(strand(0, 0), edge, 9)}${line(strand(0, 0), shine, 7)}${line(strand(0, 0), body, 7, 'stroke-dasharray="5 5"')}${line(strand(2, 0), "#fff", 1, 'stroke-opacity=".75"')}`,
  bone: (edge, body, shine) =>
    `${line(strand(1.5, 0, 1), edge, 6.6)}${line(strand(1.5, 0, 1), body, 4)}<path d="${spikes(3, (i) => [9, 6, 11][i], 4, 0.3)}" fill="${body}" stroke="${edge}" stroke-width=".6"/><g fill="${shine}" stroke="${edge}" stroke-width=".7">${dots(2, 2.3, 0, 0.25)}</g>`,
};

/** The band with a small picture in the middle of every side */
export function band(theme: Theme) {
  const middles = [0.5, 2.5, 4.5, 6.5]
    .map((u, i) => {
      const [x, y] = at(u);
      return `<g transform="translate(${x} ${y}) rotate(${[8, 98, -172, -82][i]}) scale(1.500)">${theme.bits[i % theme.bits.length]}</g>`;
    })
    .join("");
  return `<defs>${theme.defs}</defs>${STYLES[theme.style](...theme.band)}${middles}`;
}
