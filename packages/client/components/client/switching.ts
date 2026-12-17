import { createSignal } from "solid-js";

import type { Session } from "@murphy/state/stores/Auth";

/** Account that is being switched to right now */
export const [switchingTo, setSwitchingTo] = createSignal<Session>();
