import { Match, Switch, createSignal, onMount } from "solid-js";

import { RE_CUSTOM_EMOJI } from "@murphy/lib";
import { Handler } from "mdast-util-to-hast";
import { cva } from "styled-system/css";
import { Plugin } from "unified";
import { visit } from "unist-util-visit";

import { useClient } from "@murphy/client";
import { Avatar, Column, Row } from "@murphy/ui";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useState } from "@murphy/state";
import { CustomEmoji, Emoji, EmojiBase } from "../emoji";

/** Emoji that the server has been asked about */
const asked = new Set<string>();

/**
 * Render a custom emoji
 *
 * This will also display a tooltip and fallback to text if the emoji doesn't exist.
 */
export function RenderCustomEmoji(props: { id: string }) {
  const { t } = useLingui();
  const [exists, setExists] = createSignal(true);

  const client = useClient();
  const { favourites } = useState();

  /**
   * Resolve emoji
   */
  const emoji = () => client()!.emojis.get(props.id);

  /**
   * Resolve server
   */
  const server = () =>
    client()!.servers.get(
      (emoji()!.parent as { type: "Server"; id: string }).id,
    )!;

  // What it looks like depends on whether it is a sticker, which is only known
  // for servers we are in
  onMount(() => {
    if (emoji() || asked.has(props.id)) return;
    asked.add(props.id);
    client()!
      .emojis.fetch(props.id)
      .catch(() => {});
  });

  return (
    <Switch fallback={<span>{`:${emoji()?.name ?? props.id}:`}</span>}>
      <Match when={exists() && emoji()?.sticker}>
        <EmojiBase
          loading="lazy"
          draggable={false}
          src={emoji()!.originalUrl}
          alt={emoji()!.name}
          title={emoji()!.name}
          style={{ "--emoji-size": "160px" }}
          onError={() => setExists(false)}
        />
      </Match>
      <Match when={exists()}>
        <div
          onClick={(e) => {
            // Yoink logic
            if (e.altKey && !favourites.hasEmoji(props.id)) {
              favourites.toggleEmoji(props.id);
            }
          }}
          class={tooltipTrigger()}
          use:floating={{
            tooltip: {
              placement: "top",
              content: () => (
                <Row align gap="lg">
                  <span style={{ "--emoji-size": "3em" }}>
                    <Emoji emoji={props.id} />
                  </span>
                  <Switch
                    fallback={
                      <>
                        <Trans>Unknown emote</Trans>
                        <FetchEmote id={props.id} />
                      </>
                    }
                  >
                    <Match when={emoji()?.parent.type === "Server"}>
                      <Column align>
                        <span>{`:${emoji()!.name}:`}</span>
                        <Switch fallback={<Trans>Private server</Trans>}>
                          <Match when={server()}>
                            <Row align>
                              <Avatar
                                size={14}
                                src={server().animatedIconURL}
                              />
                              {server().name}
                            </Row>
                          </Match>
                        </Switch>
                        <span>
                          <Trans>Alt+Click to favourite</Trans>
                        </span>
                      </Column>
                    </Match>
                  </Switch>
                </Row>
              ),
              aria:
                emoji()?.parent.type === "Server"
                  ? t`:${emoji()!.name}: from ${
                      server()?.name ?? t`Private server`
                    }`
                  : t`Unknown emote`,
            },
          }}
        >
          <CustomEmoji id={props.id} onError={() => setExists(false)} />
        </div>
      </Match>
    </Switch>
  );
}

/**
 * Container for trigger
 */
const tooltipTrigger = cva({
  base: {
    display: "inline-block",
  },
});

/**
 * Helper to fetch unknown emotes
 */
function FetchEmote(props: { id: string }) {
  const client = useClient();
  onMount(() => client().emojis.fetch(props.id));
  return null;
}

export const remarkCustomEmoji: Plugin = () => (tree) => {
  visit(
    tree,
    "text",
    (
      node: { type: "text"; value: string },
      idx,
      parent: { children: unknown[] },
    ) => {
      const elements = node.value.split(RE_CUSTOM_EMOJI);
      if (elements.length === 1) return; // no matches

      // Generate initial node
      const newNodes: (
        | { type: "text"; value: string }
        | {
            type: "customEmoji";
            id: string;
          }
      )[] = [
        {
          type: "text",
          value: elements.shift()!,
        },
      ];

      // Process all timestamps
      for (let i = 0; i < elements.length / 2; i++) {
        // Insert components
        newNodes.push({
          type: "customEmoji",
          id: elements[i * 2],
        });

        newNodes.push({
          type: "text",
          value: elements[i * 2 + 1],
        });
      }

      parent.children.splice(idx, 1, ...newNodes);
      return idx + newNodes.length;
    },
  );
};

export const customEmojiHandler: Handler = (h, node) => {
  return {
    type: "element" as const,
    tagName: "customEmoji",
    children: [],
    properties: {
      id: node.id,
    },
  };
};
