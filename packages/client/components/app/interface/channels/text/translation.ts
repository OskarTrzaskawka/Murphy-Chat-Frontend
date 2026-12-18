import { createStore, produce } from "solid-js/store";

import type { Client, Message } from "@murphy/lib";
import { translateMessage } from "@murphy/lib/planned";

type Translation = { text: string; from: string };

/** Translations that were asked for, until the page is closed */
const [translations, setTranslations] = createStore<
  Record<string, Translation | "busy" | undefined>
>({});

export const translationOf = (message: Message) => translations[message.id];

export const hideTranslation = (message: Message) =>
  setTranslations(produce((all) => void delete all[message.id]));

/**
 * Translate a message on our own server
 * @param to Language such as `pl`
 */
export async function translate(client: Client, message: Message, to: string) {
  setTranslations(message.id, "busy");
  try {
    const translation = await translateMessage(
      client,
      message.channelId,
      message.id,
      to,
    );
    setTranslations(message.id, translation);
  } catch (error) {
    hideTranslation(message);
    throw error;
  }
}
