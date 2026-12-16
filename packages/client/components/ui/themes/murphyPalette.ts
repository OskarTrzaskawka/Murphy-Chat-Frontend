/**
 * Murphy brand colours, shared with the website and the dashboard.
 *
 * These are fixed on purpose: generating a Material scheme from coral gives a
 * washed out pink instead of the brand colour.
 */
export const MURPHY_PALETTE = {
  dark: {
    primary: "#ff6b5e",
    "on-primary": "#1a0c0a",
    "primary-container": "#3f1f1c",
    "on-primary-container": "#ffe3de",
    secondary: "#ffd0c2",
    "on-secondary": "#3a1210",
    "secondary-container": "#2c2025",
    "on-secondary-container": "#fff1e8",
    tertiary: "#ffd34d",
    "on-tertiary": "#22142a",
    "tertiary-container": "#4a3a12",
    "on-tertiary-container": "#ffe9a8",
    error: "#ff8fa3",
    "on-error": "#4a0516",
    "error-container": "#7a1030",
    "on-error-container": "#ffd9df",

    "surface-dim": "#0b0709",
    surface: "#0b0709",
    "surface-bright": "#3a2b30",
    "surface-container-lowest": "#0b0709",
    "surface-container-low": "#151013",
    "surface-container": "#1c1519",
    "surface-container-high": "#221a1e",
    "surface-container-highest": "#2c2025",

    "on-surface": "#fff1e8",
    "on-surface-variant": "#c9b3ad",
    outline: "#a08c88",
    "outline-variant": "#3a2b30",

    "inverse-surface": "#fff1e8",
    "inverse-on-surface": "#1d1024",
    "inverse-primary": "#a82a1f",
  },
  light: {
    primary: "#c0392d",
    "on-primary": "#ffffff",
    "primary-container": "#ffd9d1",
    "on-primary-container": "#5c130c",
    secondary: "#8a3b32",
    "on-secondary": "#ffffff",
    "secondary-container": "#f3d9d0",
    "on-secondary-container": "#1d1024",
    tertiary: "#775a00",
    "on-tertiary": "#ffffff",
    "tertiary-container": "#ffe9a8",
    "on-tertiary-container": "#251a00",
    error: "#b3133f",
    "on-error": "#ffffff",
    "error-container": "#ffd9df",
    "on-error-container": "#5c0a22",

    "surface-dim": "#f1d9cf",
    surface: "#fff5f0",
    "surface-bright": "#ffffff",
    "surface-container-lowest": "#ffffff",
    "surface-container-low": "#fff1ea",
    "surface-container": "#fbe9e1",
    "surface-container-high": "#f7e2d9",
    "surface-container-highest": "#f1d9cf",

    "on-surface": "#1d1024",
    "on-surface-variant": "#5a4650",
    outline: "#80696f",
    "outline-variant": "#e3cdc6",

    "inverse-surface": "#1d1024",
    "inverse-on-surface": "#fff1e8",
    "inverse-primary": "#ff8a7f",
  },
} as const;

/** Accents that stay the same in light and dark mode */
export const MURPHY_FIXED = {
  "primary-fixed": "#ffe3de",
  "primary-fixed-dim": "#ffd0c2",
  "on-primary-fixed": "#3a1210",
  "on-primary-fixed-variant": "#7a1d15",
} as const;

export const MURPHY_ACCENT = "#ff6b5e";
