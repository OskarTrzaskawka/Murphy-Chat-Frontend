import { ComponentProps, createSignal, Show, splitProps } from "solid-js";

import { EmojiBase, RE_UNICODE_EMOJI_REGIONAL_INDICATOR, toCodepoint } from ".";

/**
 * Only packs that we host ourselves are offered
 */
export type UnicodeEmojiPacks = "twemoji";

export const UNICODE_EMOJI_PACKS: UnicodeEmojiPacks[] = ["twemoji"];

/**
 * Messages may carry a private use character that names an emoji pack. We only
 * have one pack, so nothing is added to new messages, while
 * {@link startsWithPackPUA} still strips the marker from existing ones.
 */
export const UNICODE_EMOJI_PACK_PUA: Record<string, string> = {};

export const UNICODE_EMOJI_MIN_PACK = "\uE0E0".codePointAt(0)!;
export const UNICODE_EMOJI_MAX_PACK = "\uE0E6".codePointAt(0)!;

export const UNICODE_EMOJI_PUA_PACK: Record<string, UnicodeEmojiPacks> = {
  ["\uE0E0"]: "twemoji",
  ["\uE0E1"]: "twemoji",
  ["\uE0E2"]: "twemoji",
  ["\uE0E3"]: "twemoji",
  ["\uE0E4"]: "twemoji",
  ["\uE0E5"]: "twemoji",
  ["\uE0E6"]: "twemoji",
};

export const startsWithPackPUA = (emoji: string) => {
  if (emoji.startsWith(":")) return false;
  if (emoji.slice(0, 1).match("[\uE0E0-\uE0E6]")) return true;

  return false;
};

export const isRegionalIndicator = (emoji: string): boolean => {
  return !!emoji.match(RE_UNICODE_EMOJI_REGIONAL_INDICATOR);
};

/**
 * URL of the image for an emoji
 *
 * Files follow the Twemoji naming scheme: the variation selector is only part
 * of the name for sequences that are joined with a zero width joiner. The eye
 * in a speech bubble is the only exception.
 */
export function unicodeEmojiUrl(
  _pack: UnicodeEmojiPacks | undefined,
  text: string,
) {
  const name = toCodepoint(
    text.includes("\u200D") && !text.startsWith("\u{1F441}")
      ? text
      : text.replaceAll("\uFE0F", ""),
  );

  return `${import.meta.env.BASE_URL}assets/emoji/${name}.svg`;
}

/**
 * Display Unicode emoji
 */
export function UnicodeEmoji(
  props: { emoji: string; pack?: UnicodeEmojiPacks } & Omit<
    ComponentProps<typeof EmojiBase>,
    "loading" | "class" | "alt" | "draggable" | "src"
  >,
) {
  const [local, remote] = splitProps(props, ["emoji", "pack"]);

  // newer emoji may be missing from the pack, show the system one instead
  const [missing, setMissing] = createSignal<string>();

  return (
    <Show when={missing() !== local.emoji} fallback={<>{local.emoji}</>}>
      <EmojiBase
        {...remote}
        loading="lazy"
        class="emoji"
        alt={local.emoji}
        draggable={false}
        src={unicodeEmojiUrl(local.pack, local.emoji)}
        onError={() => setMissing(local.emoji)}
      />
    </Show>
  );
}
