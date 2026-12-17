import { currentSeason } from "@murphy/common/lib/season";
import { progress, splashBackground } from "@murphy/common/lib/splash";

/**
 * Runs before the app: dresses the loading screen for the holiday and follows
 * how much has been downloaded. Keep it small, people wait for it.
 */
const season = currentSeason();
if (season) document.documentElement.dataset.season = season;

const background = splashBackground();
if (background)
  document.documentElement.style.setProperty("--splash", background);

/** Downloading is this much of the way, the rest is starting the app */
const DOWNLOADS = 0.7;

const wanted = new Set(
  [
    ...document.querySelectorAll<HTMLLinkElement | HTMLScriptElement>(
      'link[rel="modulepreload"], link[rel="stylesheet"], script[type="module"][src]',
    ),
  ].map((element) =>
    element instanceof HTMLLinkElement ? element.href : element.src,
  ),
);
const total = wanted.size;

new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) wanted.delete(entry.name);
  progress(((total - wanted.size) / Math.max(1, total)) * DOWNLOADS);
}).observe({ type: "resource", buffered: true });
