import { createSignal } from "solid-js";

/**
 * Installs the version that was downloaded in the background, if there is one
 */
export const [pendingUpdate, setPendingUpdate] = createSignal<() => void>();

/**
 * Asks the server for a newer version, unavailable while developing
 */
export const [updateCheck, setUpdateCheck] =
  createSignal<() => Promise<void>>();
