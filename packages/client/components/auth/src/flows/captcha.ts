import { onCleanup } from "solid-js";

const SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      execution: "execute";
      appearance: "interaction-only";
      callback: (token: string) => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
      "before-interactive-callback": () => void;
      "after-interactive-callback": () => void;
    },
  ): string;
  execute(id: string): void;
  reset(id: string): void;
  remove(id: string): void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let loading: Promise<Turnstile> | undefined;

function load() {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject();
    script.onerror = reject;
    document.head.append(script);
  }).catch(() => {
    // so that the next attempt loads it again
    loading = undefined;
    throw { type: "CaptchaNotLoaded" };
  });

  return loading;
}

/**
 * Cloudflare Turnstile. People only see it if they have to do something.
 * @returns Function that checks for a human and resolves to a token
 */
export function createCaptcha(container: () => HTMLElement, sitekey: string) {
  let widget: string | undefined;
  let finish: ((token?: string) => void) | undefined;

  // it is ready sooner if it doesn't start loading with the button
  load().catch(() => {});
  onCleanup(() => widget && window.turnstile?.remove(widget));

  return async () => {
    const turnstile = await load();

    return new Promise<string>((resolve, reject) => {
      finish = (token) =>
        token ? resolve(token) : reject({ type: "CaptchaFailed" });

      if (widget) turnstile.reset(widget);
      else
        widget = turnstile.render(container(), {
          sitekey,
          execution: "execute",
          appearance: "interaction-only",
          callback: (token) => finish?.(token),
          "error-callback": () => finish?.(),
          "timeout-callback": () => finish?.(),
          "before-interactive-callback": () => {
            container().style.marginBottom = "18px";
            container().scrollIntoView({ block: "center", behavior: "smooth" });
          },
          "after-interactive-callback": () =>
            container().style.removeProperty("margin-bottom"),
        });

      turnstile.execute(widget);
    });
  };
}
