import {
  type Theme,
  around,
  at,
  ball,
  glow,
  hills,
  live,
  shade,
  star,
} from "./kit";

const FLAKE = around(
  6,
  '<path d="M0 0V-4.600M0-2.400L-1.300-3.500M0-2.400L1.300-3.500M0-1.200L-.8-1.900M0-1.200L.8-1.900" fill="none" stroke="#fff" stroke-width=".55" stroke-linecap="round"/>',
);

const fir = (a: string, b: string) =>
  `<path d="M-.6 5h1.200V3.500h-1.200z" fill="#5c3520"/>${[
    [4, 4.2, 3],
    [1.7, 3.4, 2.9],
    [-0.6, 2.5, 2.9],
  ]
    .map(
      ([y, w, h]) =>
        `<path d="M0 ${y - h}Q${w * 0.4} ${y - 1} ${w} ${y}Q0 ${y + 0.8} ${-w} ${y}Q${-w * 0.4} ${y - 1} 0 ${y - h}z" fill="${a}"/><path d="M0 ${y - h}Q${w * 0.3} ${y - 1.5} ${w * 0.6} ${y - 0.9}Q${w * 0.2} ${y - 1.2} 0 ${y - 1.1}Q${-w * 0.3} ${y - 1.3} ${-w * 0.5} ${y - 1}Q${-w * 0.2} ${y - 1.8} 0 ${y - h}z" fill="${b}"/>`,
    )
    .join("")}`;

const holly =
  '<path d="M0 0C.5-1.200 1.300-1.100 1.300-1.900 1.900-1.700 2.400-2.200 2.600-2.800 3.200-2.300 3.900-2.600 4.300-3.100 4.500-2.300 5.200-2.100 5.900-2 5.300-1.500 5.200-.8 5.400-.2 4.600-.4 3.900 0 3.700.6 3-.1 2.200.2 1.900.8 1.300.2.6.6 0 0z" fill="url(#leaf)" stroke="#0e3a22" stroke-width=".2"/>';

const heart = (fill: string) =>
  `<path d="M0 4.200C-6.200.2-4.700-4.200-2.100-4.200-.8-4.200-.2-3.400 0-2.700.2-3.400.8-4.200 2.100-4.200 4.700-4.200 6.200.2 0 4.200z" fill="${fill}"/><path d="M-3.200-1.600Q-3-3.100-1.900-3" stroke="#fff" stroke-opacity=".8" stroke-width=".7" stroke-linecap="round" fill="none"/>`;

const egg = (fill: string, a: string, b: string) =>
  `<path d="M0-4.800C2.900-4.800 4.200-.8 4.200 1.300S2.400 4.800 0 4.800-4.200 3.500-4.200 1.300-2.900-4.800 0-4.800z" fill="${fill}"/><path d="M-3.700-.9l1.200-1 1.250 1L0-1.900 1.250-.9l1.250-1 1.200 1" fill="none" stroke="${a}" stroke-width=".9" stroke-linejoin="round"/><g fill="${b}"><circle cx="-2.200" cy="1.700" r=".65"/><circle cx="0" cy="2.300" r=".65"/><circle cx="2.200" cy="1.700" r=".65"/></g><path d="M-2.200-2.400Q-1.500-3.800-.6-4" stroke="#fff" stroke-opacity=".7" stroke-width=".6" fill="none" stroke-linecap="round"/>`;

const bulb = (fill: string) =>
  `<circle r="3.600" fill="${fill}" fill-opacity=".22"/><path d="M-.9-3h1.800v1.200h-1.800z" fill="#1f5a38"/><path d="M-1-1.900C-2.500-.4-1.900 2.400 0 3.600 1.900 2.400 2.500-.4 1-1.900z" fill="${fill}"/><path d="M-.9-1C-1.600 0-1.200 1.300-.6 1.900" stroke="#fff" stroke-opacity=".8" stroke-width=".5" fill="none"/>`;

/** Snowman with a hat, waves with a twig */
const snowman = `<path d="M3 .2L5.800-2M5-1.300l1.300.3M5.100-1.400L5-2.700" stroke="#6b4530" stroke-width=".45" stroke-linecap="round"/><circle cy="2" r="3.300" fill="url(#snow)"/><circle cy="-2.300" r="2.300" fill="url(#snow)"/><path d="M-2.500-3.500h5l-.2.700h-4.600z" fill="#22283c"/><path d="M-1.600-3.500l.2-2.600h2.800l.2 2.600z" fill="#2f3752"/><path d="M-1.600-4.200h3.200l.05.7h-3.300z" fill="#e0303e"/><path d="M-2.100-.7Q0 .4 2.100-.7l.2.9Q0 1.300-2.300.2z" fill="#e0303e"/><path d="M1 0l1.100 2 .9-.5-.8-1.800z" fill="#b51f2f"/><path d="M0-2.200l2.200.5L0-1.500z" fill="#ff9a3d"/><g fill="#22283c"><circle cx="-.8" cy="-2.800" r=".3"/><circle cx=".8" cy="-2.800" r=".3"/><circle cy="1.500" r=".3"/><circle cy="2.700" r=".3"/></g>`;

const present = `<path d="M-3.600 4.500v-6h7.200v6z" fill="url(#red)"/><path d="M-4.100-1.200v-1.800h8.200v1.800z" fill="#ff6a64"/><path d="M-.8 4.500V-3h1.600v7.500z" fill="#ffe08a"/><path d="M0-3C-3-6.500-4.800-4-2.500-3.100zM0-3C3-6.500 4.800-4 2.500-3.100z" fill="none" stroke="#ffe08a" stroke-width=".9"/>`;

const bat =
  '<path d="M0-.6C-1.300-2-3-2.900-6-2.700-5-1.800-4.700-.8-4.800.4-3.600-.3-2.700.1-2.300 1-1.500.4-.7.5 0 1 .7.5 1.500.4 2.300 1 2.700.1 3.600-.3 4.800.4 4.700-.8 5-1.800 6-2.700 3-2.900 1.300-2 0-.6z" fill="#8a63dc"/><path d="M-.8-.7L-.7-1.900-.2-1.200H.2L.7-1.900.8-.7z" fill="#8a63dc"/><g fill="#ffe27a"><circle cx="-.3" cy="-.4" r=".18"/><circle cx=".3" cy="-.4" r=".18"/></g>';

const pumpkin = `<path d="M-.5-3.300Q-.6-5-2-5.200-.4-6 .8-3.400z" fill="#5f9440"/><ellipse cx="-2.500" cy="0" rx="2.200" ry="3.500" fill="url(#pump)" stroke="#a03c08" stroke-width=".2"/><ellipse cx="2.500" cy="0" rx="2.200" ry="3.500" fill="url(#pump)" stroke="#a03c08" stroke-width=".2"/><ellipse rx="2.500" ry="3.700" fill="url(#pump)" stroke="#a03c08" stroke-width=".2"/>${live("glow", '<path d="M-2.900-.2l1.700-1.600.4 1.700zM2.900-.2l-1.700-1.600-.4 1.700zM-.4.800l.4-.8.4.8zM-3.100 1Q0 3.700 3.100 1l-1 .3-.7.7-.7-.6-.7.7-.7-.7-.7.6-.7-.7z" fill="#fff0a0" stroke="#ffb03d" stroke-width=".25"/>', 1.6)}`;

const ghost = `<path d="M-3.200 4.500V-1C-3.200-6 3.200-6 3.200-1V4.500L2.100 3.500 1 4.500 0 3.500-1 4.500-2.100 3.500z" fill="#f4f0ff" fill-opacity=".92"/><path d="M-3.200 4.500V-1c0-2 .9-3 1.800-3.500C-2.200-2-2 2-1.900 3.700z" fill="#b9a6ea" fill-opacity=".6"/><g fill="#2a1a48"><ellipse cx="-.9" cy="-1.300" rx=".55" ry=".8"/><ellipse cx="1.200" cy="-1.300" rx=".55" ry=".8"/><ellipse cx=".2" cy=".7" rx=".6" ry=".8"/></g>`;

const bunny = `<path d="M-1.900-1.500C-3.600-6-2.600-7.600-1.800-7.300-.8-7-.6-4-.6-2zM1.900-1.500C3.600-6 2.600-7.600 1.800-7.300.8-7 .6-4 .6-2z" fill="#fff" stroke="#e9cfd8" stroke-width=".2"/><path d="M-1.800-2.600C-2.600-5-2.300-6.300-1.900-6.300S-1.200-4.500-1.200-2.800zM1.800-2.600C2.600-5 2.300-6.300 1.900-6.300S1.200-4.500 1.200-2.800z" fill="#ffb3cb"/><circle cy="1" r="3.600" fill="#fff" stroke="#e9cfd8" stroke-width=".2"/><g fill="#3a2430"><circle cx="-1.300" cy=".4" r=".45"/><circle cx="1.300" cy=".4" r=".45"/></g><path d="M-.5 1.400h1L0 2z" fill="#ff7ea3"/><path d="M0 2v.6M-.8 3Q0 3 0 2.600 0 3 .8 3" stroke="#a56a80" stroke-width=".25" fill="none"/><g fill="#ffc7d8"><ellipse cx="-2.300" cy="1.700" rx=".7" ry=".45"/><ellipse cx="2.300" cy="1.700" rx=".7" ry=".45"/></g>`;

const tulip = (fill: string) =>
  `<path d="M0 5V0" stroke="#4d9a4a" stroke-width=".7"/><path d="M0 4.500C-2.600 3.500-2.600 1.500-2.400.6-1.200 1.200 0 2.500 0 4.500zM0 4.500C2.600 3.500 2.600 1.500 2.400.6 1.200 1.200 0 2.500 0 4.500z" fill="#68b85c"/><path d="M-2.300-4.200L-1.100-3 0-4.800 1.100-3 2.300-4.200C2.900-1 1.900.8 0 .8S-2.900-1-2.300-4.200z" fill="${fill}"/><path d="M0-4.800C-1-2.500-1-.8 0 .8 1-.8 1-2.500 0-4.800z" fill="#fff" fill-opacity=".3"/>`;

const petal = (fill: string) =>
  `<path d="M0 3C-3 1-3-2-1-3.200L0-2.300 1-3.200C3-2 3 1 0 3z" fill="${fill}"/>`;

const lantern = `<path d="M0-5.500V-4" stroke="#5c2a1e" stroke-width=".4"/><circle r="5.500" fill="url(#halo)"/><path d="M-1.600-4h3.200v1h-3.200zM-1.600 3.500h3.200v1h-3.200z" fill="#3d1c14"/><path d="M-2-3.100C-4.300-1.600-4.300 2.200-2 3.600H2C4.300 2.200 4.300-1.600 2-3.100z" fill="url(#lamp)"/><path d="M-3.200-1.400Q0-.7 3.200-1.400M-3.600.2Q0 .9 3.600.2M-3.200 1.900Q0 2.600 3.200 1.900" stroke="#8a1410" stroke-opacity=".6" stroke-width=".2" fill="none"/><path d="M0 4.500V7" stroke="#f2b52c" stroke-width=".5"/>`;

const sakura = `${around(5, '<path d="M0 0C-2.300-.9-2.600-3.700-.8-4.500L0-3.800.8-4.500C2.600-3.700 2.300-.9 0 0z" fill="url(#pink)" stroke="#d0688e" stroke-opacity=".4" stroke-width=".15"/>')}<circle r=".8" fill="#d6336c"/>${around(7, '<path d="M0 0V-1.700" stroke="#ffd9e6" stroke-width=".15"/><circle cy="-1.800" r=".25" fill="#ffd34d"/>')}`;

const maple = (fill: string) =>
  `<path d="M0-5.200L.75-3.800 1.500-4.200 1.150-2.350 2.200-3.350 2.500-2.700 3.700-2.950 3.300-2 4-1.550 2.100-.25 2.350.45.22.12.15 2.200H-.15L-.22.12-2.350.45-2.100-.25-4-1.550-3.300-2-3.700-2.950-2.500-2.700-2.200-3.350-1.150-2.350-1.500-4.200-.75-3.800z" fill="${fill}"/><path d="M0 0V-4.300M0-.1L2.900-2.200M0-.1L-2.900-2.200M0-2L.9-3M0-2L-.9-3" stroke="#5c1a0a" stroke-opacity=".5" stroke-width=".17" fill="none"/>`;

const acorn = `<path d="M-2.400-.6H2.400C2.500 2.200 1 3.600 0 4.600-1 3.600-2.500 2.200-2.400-.6z" fill="url(#nut)"/><path d="M-3-.5C-3-3 3-3 3-.5 2 .3-2 .3-3-.5z" fill="#7a4a2a"/><path d="M0-2.300Q0-3.600.8-4" stroke="#5c3520" stroke-width=".6" fill="none" stroke-linecap="round"/><path d="M-1.300.6Q-1.300 1.900-.6 2.800" stroke="#fff" stroke-opacity=".5" stroke-width=".5" fill="none" stroke-linecap="round"/>`;

const fox = `<path d="M-4.200-5L-3.800.2C-3 3 -1 4.600 0 4.800 1 4.600 3 3 3.800.2L4.200-5 1.700-3.100Q0-3.600-1.700-3.100z" fill="#f0762a"/><path d="M-3.700-4L-3.300-1.300-1.900-2.700zM3.700-4L3.300-1.300 1.900-2.700z" fill="#5c2412"/><path d="M-3.800.2C-2.400 0-1 1.200 0 3.500 1 1.200 2.400 0 3.800.2 3 3 1 4.600 0 4.800-1 4.600-3 3-3.800.2z" fill="#fff5ea"/><g fill="#2a120a"><circle cx="-1.600" cy="-.2" r=".5"/><circle cx="1.600" cy="-.2" r=".5"/><ellipse cy="4" rx=".8" ry=".6"/></g>`;

export const christmas: Theme = {
  defs: `${shade("snow", "#ffffff", "#b9d2f2")}${shade("red", "#ff5a52", "#b5172a")}${shade("leaf", "#5fbf6a", "#12603a")}${ball("berry", "#ff9a8a", "#e0202e", "#8a0d18")}`,
  hero: present,
  side: `${holly}<g transform="scale(-1 1)">${holly}</g><circle cx="-.6" cy=".4" r="1.100" fill="url(#berry)"/><circle cx=".9" cy=".5" r="1.100" fill="url(#berry)"/><circle cy="-.9" r="1.100" fill="url(#berry)"/>`,
  bits: [
    bulb("#ff3d4a"),
    bulb("#ffc933"),
    bulb("#37d67a"),
    bulb("#3fa9ff"),
    FLAKE,
  ],
  move: "fall",
  sky: ["#3a0d16", "#7a1624", "#b5202f"],
  scene: `${hills("#f3f8ff", 36, 5, 46)}${at(128, 28, 2.1, fir("#1f7a4a", "#f4faff"))}${at(150, 31, 1.5, fir("#17633c", "#f4faff"))}${at(176, 24, 2.7, fir("#1f7a4a", "#f4faff"))}${at(176, 7.5, 0.8, live("glow", star(5, "#ffe27a"), 2))}`,
  band: ["#0e3a22", "#1f7a42", "#8fe0a0"],
  style: "vine",
};

export const winter: Theme = {
  defs: `${shade("snow", "#ffffff", "#aecbf0")}${shade("aur", "#36e0c8", "#7c5cff")}${shade("ice", "#f4fdff", "#8fd2ff", "#3f8fe0")}`,
  hero: snowman,
  side: `<path d="M-4 4.500L-3-2-1.500 4.500zM-2 4.500L0-5.500 2.200 4.500zM1.500 4.500L3.500-1.500 4.500 4.500z" fill="url(#ice)"/><path d="M0-5.500L-.5 4.500H-2zM3.500-1.500L3 4.500H1.500zM-3-2L-3.200 4.500H-4z" fill="#fff" fill-opacity=".6"/>`,
  bits: [
    FLAKE,
    '<circle r="1.800" fill="#fff"/>',
    FLAKE,
    '<circle r="1.100" fill="#dff0ff"/>',
  ],
  move: "fall",
  sky: ["#0c1b3c", "#15386b", "#2a6ca8"],
  scene: `${live("drift", '<path d="M40 22Q90 0 130 14T208 6V20Q160 14 130 24T40 30z" fill="url(#aur)" fill-opacity=".45"/>', 7)}${hills("#9cc0ea", 36, 8, 60, 1)}${hills("#f2f8ff", 39, 5, 44)}${at(120, 32, 1.4, fir("#3f7f96", "#f4faff"))}${at(152, 31, 1.8, fir("#2f6a86", "#f4faff"))}`,
  band: ["#2f7fd0", "#a9defa", "#ffffff"],
  style: "ice",
};

export const halloween: Theme = {
  defs: `${shade("pump", "#ffb35c", "#f5801c", "#b84208")}${glow("halo", "#ffb35c", 0.6)}`,
  hero: pumpkin,
  side: ghost,
  bits: [
    live("flap", bat, 0.5),
    '<path d="M0-3.500L.8-1 3.400-1 1.300.6 2.100 3 0 1.500-2.100 3-1.300.6-3.400-1-.8-1z" fill="#ff9a3d"/>',
    live("flap", bat, 0.6),
    '<path d="M-2.200-2L2.200-2 0 3z" fill="#ff9a3d"/><path d="M-1.600-.6L1.600-.6 2.200-2H-2.200z" fill="#ffe08a"/><path d="M-.7 1.400L0 3 .7 1.400z" fill="#fff"/>',
  ],
  move: "float",
  sky: ["#160a26", "#3a1a63", "#6b2f8a"],
  scene: `<circle cx="162" cy="17" r="13" fill="#ffe6a8"/><g fill="#e8c67a" fill-opacity=".5"><circle cx="157" cy="13" r="2.400"/><circle cx="167" cy="20" r="3.200"/><circle cx="165" cy="10" r="1.400"/></g>${at(146, 12, 1.1, live("flap", bat, 0.5))}${at(176, 9, 0.8, live("flap", bat, 0.6))}${hills("#1d0f33", 37, 6, 40)}<path d="M118 40V22M118 28l-7-7M118 25l6-7M118 31l8-4M111 21l-4-1M124 18l0-4" stroke="#1d0f33" stroke-width="1.800" fill="none" stroke-linecap="round"/>`,
  band: ["#1d0b36", "#5a2f9a", "#ff9a3d"],
  style: "bone",
};

export const valentine: Theme = {
  defs: `${shade("love", "#ff9ab6", "#f0386b", "#b5103f")}${shade("rose", "#ff6b86", "#b5123a")}`,
  hero: live("beat", heart("url(#love)"), 1.1),
  side: `<path d="M0 0Q1 3 0 6" stroke="#3f8a4a" stroke-width=".7" fill="none"/><path d="M.5 3C2.800 1.500 3.600 2.800 3.500 4 2.400 4.700 1 4.400.5 3z" fill="#5da85a"/><circle cy="-1.500" r="3.300" fill="url(#rose)"/><path d="M-2.700-2.600C-1-.6 1.700-.8 2.800-2.800M-1.700-3.700C-.7-2 1-2.200 1.700-3.900M-2.800-.4C-1 1.500 1.700 1.200 3-.7" stroke="#8a0d2c" stroke-width=".45" fill="none" stroke-linecap="round"/>`,
  bits: [
    heart("#ff7ea3"),
    petal("#ff5e8a"),
    heart("#ffd0de"),
    star(2.5, "#fff"),
  ],
  move: "rise",
  sky: ["#4a0f2a", "#a82a58", "#ff7ea3"],
  scene: `<g fill="#fff" fill-opacity=".14">${hills("#fff", 30, 9, 38)}</g>${hills("#ffd0de", 39, 6, 34, 1)}${[
    [118, 14, 1.4],
    [140, 24, 2],
    [186, 12, 1.2],
  ]
    .map(([x, y, size], i) =>
      at(x, y, size, live("bob", heart("#ffb3c9"), 3 + i, i)),
    )
    .join("")}`,
  band: ["#8a1238", "#ff6b93", "#ffe0ea"],
  style: "rope",
};

export const easter: Theme = {
  defs: shade("sky", "#bfe9ff", "#e9fff0"),
  hero: bunny,
  side: egg("#8fd6ff", "#fff", "#ffd76b"),
  bits: [
    egg("#ffb3cb", "#fff", "#fff3a8"),
    tulip("#ff8ab0"),
    egg("#c9b3ff", "#fff", "#8ff0c0"),
    petal("#ffd0e0"),
    egg("#ffe07a", "#ff8a6b", "#8fd6ff"),
  ],
  move: "float",
  sky: ["#2f7a58", "#6cc48a", "#bfeec0"],
  scene: `<g fill="#fff" fill-opacity=".75"><ellipse cx="112" cy="11" rx="14" ry="4"/><ellipse cx="121" cy="8" rx="8" ry="4.500"/></g>${hills("#4da86a", 35, 8, 52)}${hills("#7ed38a", 39, 5, 40, 1)}${at(124, 35, 1.1, egg("#ffb3cb", "#fff", "#fff3a8"), -12)}${at(138, 33, 1.5, tulip("#ffcf5c"))}${at(147, 34, 1.3, tulip("#ff8ab0"))}${at(188, 34, 1.3, tulip("#b79aff"))}`,
  band: ["#3f9a5a", "#8fe09a", "#f4ffe0"],
  style: "vine",
};

export const blossom: Theme = {
  defs: `${shade("pink", "#ffe9f1", "#ff9abd")}${shade("lamp", "#ffd76b", "#ff7a3d", "#d8331c")}${glow("halo", "#ffb35c", 0.55)}`,
  hero: lantern,
  side: sakura,
  bits: [
    petal("#ffc0d6"),
    sakura,
    petal("#ff9abd"),
    petal("#fff0f6"),
    petal("#ffb0cb"),
  ],
  move: "spin",
  sky: ["#3a1a3a", "#8a3a68", "#ff9ab8"],
  scene: `<circle cx="158" cy="21" r="15" fill="#fff1d6" fill-opacity=".9"/><path d="M100 46L134 18l8 6 8-8 34 30z" fill="#6b3a6b" fill-opacity=".75"/><path d="M134 18l-7 6 5-1 4 3 3-3 4 1z" fill="#fff"/><path d="M208 2C186 6 178 12 160 9M186 7l-9 9M176 9l-4-6" stroke="#4a2a30" stroke-width="2" fill="none" stroke-linecap="round"/>${[
    [160, 9, 1.1],
    [172, 4, 0.9],
    [177, 16, 1.2],
    [186, 7, 1],
    [196, 3, 1.2],
    [193, 12, 0.8],
  ]
    .map(([x, y, size], i) =>
      at(x, y, size, live("bob", sakura, 3 + (i % 3), i), i * 25),
    )
    .join("")}`,
  band: ["#4a2a24", "#8a5a4c", "#ffc9dc"],
  style: "vine",
};

export const autumn: Theme = {
  defs: `${shade("m1", "#ffb13d", "#c4301a")}${shade("m2", "#ffe066", "#d9761a")}${shade("m3", "#ff6a4a", "#8a1218")}${shade("nut", "#e0a35c", "#8a5228")}`,
  hero: fox,
  side: acorn,
  bits: [
    maple("url(#m1)"),
    maple("url(#m2)"),
    maple("url(#m3)"),
    maple("url(#m1)"),
  ],
  move: "spin",
  sky: ["#3a150c", "#8a3a14", "#e08a2e"],
  scene: `${hills("#a8461c", 32, 9, 48, 1)}${hills("#6b2a14", 39, 5, 38)}${[
    [118, 24, 8, "#e0661c"],
    [140, 20, 10, "#f0a02e"],
    [190, 21, 9, "#d8431c"],
  ]
    .map(
      ([x, y, r, fill]) =>
        `<path d="M${+x - 1} 42V${y}h2V42z" fill="#4a2416"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${+x - 3}" cy="${+y - 3}" r="${+r * 0.45}" fill="#fff" fill-opacity=".16"/>`,
    )
    .join("")}`,
  band: ["#3a1c10", "#8a5230", "#f0b46b"],
  style: "vine",
};
