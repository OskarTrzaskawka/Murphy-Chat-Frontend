import { EmojiContextMenu } from "@murphy/app/menus/EmojiContextMenu";
import { debounce } from "@murphy/common";
import type { Emoji, Server } from "@murphy/lib";
import {
  UNICODE_EMOJI_PACK_PUA,
  UnicodeEmoji,
  isRegionalIndicator,
} from "@murphy/markdown/emoji/UnicodeEmoji";
import { UNICODE_ZWNJ } from "@murphy/markdown/emoji/util";
import { useState } from "@murphy/state";
import { Avatar, Ripple } from "@murphy/ui/components/design";
import { Row } from "@murphy/ui/components/layout";
import { Symbol } from "@murphy/ui/components/utils";
import { Match, Show, Switch, createSignal, useContext } from "solid-js";
import { styled } from "styled-system/jsx";
import { CompositionMediaPickerContext } from "../CompositionMediaPicker";

export type Item =
  | {
      /**
       * Server header
       */
      t: 0;
      server: Server;
    }
  | {
      /**
       * Spacing element
       */
      t: 1;
    }
  | {
      /**
       * Custom emoji
       */
      t: 2;
      emoji: Emoji;
      favourited: boolean;
    }
  | {
      /**
       * Title header
       */
      t: 3;
      title: string;
      id: string;
      symbol?: string;
      fill?: boolean;
    }
  | {
      /**
       * Unicode emoji
       */
      t: 4;
      name: string;
      text: string;
      favourited: boolean;
    };

export const [hoveredItem, setHoveredItem] = createSignal<Item | null>(null);

export const EmojiItem = (props: {
  style: unknown;
  tabIndex: number;
  item: Item;
}) => {
  const { settings, favourites } = useState();
  const { onTextReplacement } = useContext(CompositionMediaPickerContext);

  // Debounce usage tracking to prevent spamclicks from counting as use
  const debouncedRecordUse = debounce(
    (id: string) => favourites.recordUse(id),
    1000,
  );

  return (
    <EmojiOption
      style={props.style as never}
      type={props.item.t}
      tabIndex={props.tabIndex}
      role="listitem"
      onClick={(e) => {
        if (props.item.t === 2) {
          // Toggle favourability if alt is held down.
          if (e.altKey) {
            favourites.toggleEmoji(props.item.emoji.id);
            return;
          }
          onTextReplacement(`:${props.item.emoji.id}:`);
          debouncedRecordUse(props.item.emoji.id);
        }

        if (props.item.t === 4) {
          // Toggle favourability if alt is held down.
          if (e.altKey) {
            favourites.toggleEmoji(props.item.name);
            return;
          }
          onTextReplacement(
            `${UNICODE_EMOJI_PACK_PUA[settings.getValue("appearance:unicode_emoji")!] ?? ""}${isRegionalIndicator(props.item.text) ? UNICODE_ZWNJ + props.item.text : props.item.text}`,
          );
          debouncedRecordUse(props.item.name);
        }
      }}
      onMouseEnter={() => {
        if (props.item.t === 2 || props.item.t === 4)
          setHoveredItem(props.item);
      }}
    >
      <Switch>
        <Match when={props.item.t === 0}>
          <ServerHeader server={(props.item as Item & { t: 0 }).server} />
        </Match>
        <Match when={props.item.t === 2}>
          <Ripple />
          <Show keyed when={(props.item as Item & { t: 2 }).emoji}>
            {(emoji) => (
              <img
                use:floating={{
                  contextMenu: () => <EmojiContextMenu id={emoji.id} />,
                }}
                src={emoji.url}
              />
            )}
          </Show>
        </Match>
        <Match when={props.item.t === 3}>
          <Row align>
            <Show when={(props.item as Item & { t: 3 }).symbol}>
              <Symbol fill={(props.item as Item & { t: 3 }).fill}>
                {(props.item as Item & { t: 3 }).symbol}
              </Symbol>
            </Show>
            <span>{(props.item as Item & { t: 3 }).title}</span>
          </Row>
        </Match>
        <Match when={props.item.t === 4}>
          <Ripple />
          <Show keyed when={(props.item as Item & { t: 4 }).text}>
            <span
              use:floating={{
                contextMenu: () => (
                  <EmojiContextMenu id={(props.item as Item & { t: 4 }).name} />
                ),
              }}
            >
              <UnicodeEmoji
                emoji={(props.item as Item & { t: 4 }).text}
                pack={settings.getValue("appearance:unicode_emoji")}
              />
            </span>
          </Show>
        </Match>
      </Switch>
    </EmojiOption>
  );
};

const EmojiOption = styled("div", {
  base: {},
  variants: {
    type: {
      0: {},
      1: {},
      2: {},
      3: {},
      4: {},
    },
  },
  compoundVariants: [
    {
      type: [0, 3],
      css: {
        position: "absolute",
        left: 0,
        width: "100% !important",
        display: "flex",
        alignItems: "center",
        paddingInline: "var(--gap-md)",
        zIndex: 1,
      },
    },
    {
      type: [2, 4],
      css: {
        width: "100%",
        cursor: "pointer",
        position: "relative",
        padding: "var(--gap-sm)",
        borderRadius: "var(--borderRadius-sm)",

        "--emoji-size": "100%",
        "& img": {
          width: "100%",
          height: "100%",
          objectFit: "contain",
        },
      },
    },
  ],
});

function ServerHeader(props: { server: Server }) {
  return (
    <Row align>
      <Avatar
        size={24}
        src={props.server.animatedIconURL}
        fallback={props.server.name}
      />
      <span>{props.server.name}</span>
    </Row>
  );
}
