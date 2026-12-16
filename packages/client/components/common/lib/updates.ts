import { createSignal } from "solid-js";

/**
 * Installs the version that was downloaded in the background, if there is one
 */
export const [pendingUpdate, setPendingUpdate] = createSignal<() => void>();
