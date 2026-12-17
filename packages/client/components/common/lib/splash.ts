/**
 * Loading screen in index.html. It is there before any script and goes away as
 * soon as there is something to see, so fast devices hardly show it.
 */
const KEY = "splash-background";
const splash = () => document.getElementById("splash");

/** Move the bar, it never goes back */
export function progress(value: number) {
  const element = splash();
  if (!element) return;
  const now = Number(element.getAttribute("aria-valuenow")) / 100;
  if (value <= now) return;
  element.setAttribute("aria-valuenow", String(Math.round(value * 100)));
  element.style.setProperty("--progress", String(value));
}

/** Colour of the app on the last visit, so nothing flashes */
export function splashBackground() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Wait until the app shows something other than its own loading screens */
export function watchSplash(root: HTMLElement) {
  const started = performance.now();
  const timer = setInterval(() => {
    const waiting = document.querySelectorAll("[data-loading-screen]").length;
    if (waiting || !root.firstElementChild) {
      // starting takes a moment on slow devices, keep it moving towards 95 %
      const time = (performance.now() - started) / 1000;
      progress(0.72 + 0.23 * (1 - Math.exp(-time / 1.5)));
      return;
    }

    clearInterval(timer);
    progress(1);
    try {
      localStorage.setItem(
        KEY,
        getComputedStyle(document.body).backgroundColor,
      );
    } catch {
      // private windows may not allow it
    }

    const element = splash();
    element?.setAttribute("data-done", "");
    setTimeout(() => element?.remove(), 320);
  }, 40);
}
