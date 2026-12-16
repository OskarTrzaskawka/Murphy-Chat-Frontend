import { detect } from "detect-browser";

import { BRAND } from "@murphy/common/lib/brand";

/**
 * Name of this browser, shown in the list of sessions
 */
export function deviceName() {
  const browser = detect();

  // Generate a friendly name for this browser
  let friendly_name;
  if (browser) {
    let { name, os } = browser as { name: string; os: string };
    if (name === "ios") {
      name = "safari";
    } else if (name === "fxios") {
      name = "firefox";
    } else if (name === "crios") {
      name = "chrome";
    } else if (os === "Mac OS" && navigator.maxTouchPoints > 0) {
      os = "iPadOS";
    }

    friendly_name = `${BRAND.name} for Web (${name} on ${os})`;
  } else {
    friendly_name = `${BRAND.name} for Web (Unknown Device)`;
  }

  return friendly_name;
}
