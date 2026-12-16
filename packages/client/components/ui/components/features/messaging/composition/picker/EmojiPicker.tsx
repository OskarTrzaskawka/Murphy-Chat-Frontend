import { Trans, useLingui } from "@lingui/solid/macro";
import { useClient } from "@murphy/client";
import { useDevice } from "@murphy/common";
import type { Channel, Server } from "@murphy/lib";
import { hasPremium } from "@murphy/lib/premium";
import { UnicodeEmoji } from "@murphy/markdown/emoji/UnicodeEmoji";
import { useState } from "@murphy/state";
import { Avatar, TextField } from "@murphy/ui/components/design";
import { Row } from "@murphy/ui/components/layout";
import { Symbol } from "@murphy/ui/components/utils";
import { VirtualContainer } from "@murphy/ui/components/utils/VirtualContainer";
import {
  EMOJI_LIST,
  EMOJI_SET,
  getEmojiByShorthand,
  isCustomEmoji,
} from "@murphy/ui/emojis";
import { createResizeObserver } from "@solid-primitives/resize-observer";
import {
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  on,
  onMount,
} from "solid-js";
import { compositionContent } from "./CompositionMediaPicker";
import {
  type Item,
  EmojiItem,
  hoveredItem,
  setHoveredItem,
} from "./emojiPicker/EmojiItem";
import { type SidebarSection, ServerItem } from "./emojiPicker/ServerItem";
import {
  EmojiListColumn,
  EmojiPreviewBar,
  PreviewEmoji,
  PreviewFrom,
  PreviewName,
  Stack,
  scrollContainer,
  searchBar,
} from "./emojiPicker/styles";

/**
 * Emoji picker
 */
export function EmojiPicker(props: { channel?: Channel }) {
  const client = useClient();
  const { favourites, ordering, settings } = useState();
  const { isMobile } = useDevice();
  const { t } = useLingui();

  const [filter, setFilter] = createSignal("");
  const [colCount, setColCount] = createSignal(0);

  let serverScrollTargetElement!: HTMLDivElement;
  let emojiScrollTargetElement!: HTMLDivElement;

  onMount(() =>
    createResizeObserver(emojiScrollTargetElement, ({ width }) =>
      setColCount(Math.floor(width / 40)),
    ),
  );

  // Fetch all favorite emojis on change
  createEffect(
    on(
      () => favourites.emojis(),
      (ids) => {
        for (const id of ids) {
          if (isCustomEmoji(id))
            client()
              .emojis.fetch(id)
              .catch(() => {});
        }
      },
    ),
  );

  /** Emoji from other servers are part of Premium */
  const onlyOwnEmoji = () => Boolean(props.channel) && !hasPremium(client());

  /** Whether this emoji can be sent here */
  const usable = (id: string) => {
    if (!isCustomEmoji(id)) return true;
    // If the emoji doesn't exist anymore just ignore it, it'll go away eventually.
    const emoji = client().emojis.get(id);
    if (!emoji) return false;
    return (
      !onlyOwnEmoji() ||
      (emoji.parent.type === "Server" &&
        emoji.parent.id === props.channel!.server?.id)
    );
  };

  // emoji from other servers need permission
  const servers = createMemo(() => {
    if (onlyOwnEmoji()) {
      return props.channel!.server ? [props.channel!.server] : [];
    }

    if (
      props.channel?.server &&
      !props.channel.havePermission("UseExternalEmojis")
    ) {
      return [props.channel.server];
    }

    const ordered = ordering.orderedServers(client());
    if (props.channel?.server) {
      return [
        props.channel.server,
        ...ordered.filter((server) => server.id !== props.channel!.server?.id),
      ];
    }
    return ordered;
  });

  const favouriteEmojis = () => favourites.emojis().filter(usable);

  // faster lookups for items below (expensive operation)
  const favSet = createMemo(() => new Set(favouriteEmojis()));

  const topEmoji = () => favourites.topEmoji(colCount() * 3).filter(usable);

  const items = createMemo(() => {
    const cols = colCount();
    if (!cols) return [];

    const filterText = filter().toLowerCase();

    const favEmojis = favSet();

    if (filterText) {
      return [
        ...servers().flatMap((server) =>
          server.emojis
            .filter((emoji) => emoji.name.toLowerCase().includes(filterText))
            .map((emoji) => ({
              t: 2,
              emoji,
              favourited: favEmojis.has(emoji.id),
            })),
        ),
        ...EMOJI_SET.filter(
          (ed) =>
            ed.shorthands.filter((sh) => sh.toLowerCase().includes(filterText))
              .length > 0,
        ).map((ed) => ({
          t: 4,
          name: ed.shorthands[0],
          text: ed.emoji,
          favourited: favEmojis.has(ed.shorthands[0]),
        })),
      ] as Item[];
    }

    const items: Item[] = [];

    if (favEmojis.size > 0) {
      items.push({
        t: 3,
        title: t`Favourites`,
        id: "favourites",
        symbol: "star",
        fill: true,
      });

      while (items.length % cols) {
        items.push({ t: 1 });
      }

      for (const id of favEmojis) {
        if (isCustomEmoji(id)) {
          const emoji = client().emojis.get(id);
          items.push({
            t: 2,
            emoji: emoji!,
            favourited: true,
          });
        } else {
          const emoji = getEmojiByShorthand(id);
          // Stale emoji shorthand detection
          if (!emoji) continue;
          items.push({
            t: 4,
            name: emoji.shorthands[0],
            text: emoji.emoji,
            favourited: true,
          });
        }
      }

      while (items.length % cols) {
        items.push({ t: 1 });
      }
    }

    const top = topEmoji();

    if (top.length > 0) {
      items.push({
        t: 3,
        title: t`Frequently Used`,
        id: "top",
        symbol: "history",
      });

      while (items.length % cols) {
        items.push({ t: 1 });
      }

      for (const id of top) {
        if (isCustomEmoji(id)) {
          const emoji = client().emojis.get(id);
          items.push({
            t: 2,
            emoji: emoji!,
            favourited: favEmojis.has(id),
          });
        } else {
          const emoji = getEmojiByShorthand(id)!;
          items.push({
            t: 4,
            name: emoji.shorthands[0],
            text: emoji.emoji,
            favourited: favEmojis.has(emoji.shorthands[0]),
          });
        }
      }

      while (items.length % cols) {
        items.push({ t: 1 });
      }
    }

    for (const server of servers()) {
      const emojis = server.emojis;

      if (emojis.length === 0) continue;

      items.push({
        t: 0,
        server,
      });

      while (items.length % cols) {
        items.push({ t: 1 });
      }

      for (const emoji of emojis) {
        items.push({
          t: 2,
          emoji,
          favourited: favEmojis.has(emoji.id),
        });
      }

      while (items.length % cols) {
        items.push({ t: 1 });
      }
    }

    items.push({
      t: 3,
      title: t`Default`,
      id: "default",
    });

    while (items.length % cols) {
      items.push({ t: 1 });
    }

    for (const emoji of EMOJI_LIST) {
      items.push({
        t: 4,
        name: emoji.shorthands[0],
        text: emoji.emoji,
        favourited: favEmojis.has(emoji.shorthands[0]),
      });
    }

    return items;
  });

  createEffect(() => {
    if (hoveredItem() !== null) return;
    const first = items().find((item) => item.t === 2 || item.t === 4) ?? null;
    setHoveredItem(first);
  });

  return (
    <Stack>
      <TextField
        autoFocus={!isMobile}
        variant="outlined"
        placeholder={t`Search for emojis...`}
        value={filter()}
        onInput={(e) => setFilter(e.currentTarget.value)}
        class={searchBar}
      />
      <Show when={onlyOwnEmoji()}>
        <small style={{ padding: "0 12px 8px", opacity: 0.75 }}>
          <Trans>
            With Murphy Premium you can use emoji from your servers everywhere.
          </Trans>
        </small>
      </Show>
      <Row gap={"none"} class={compositionContent()}>
        <div
          ref={serverScrollTargetElement}
          use:invisibleScrollable={{
            class: scrollContainer({ component: "serverRail" }),
          }}
        >
          <VirtualContainer
            items={[
              ...(favouriteEmojis().length > 0
                ? [
                    {
                      type: "section",
                      id: "favourites",
                      symbol: "star",
                      fill: true,
                    } as SidebarSection,
                  ]
                : []),
              ...(topEmoji().length > 0
                ? [
                    {
                      type: "section",
                      id: "top",
                      symbol: "history",
                      fill: false,
                    } as SidebarSection,
                  ]
                : []),
              ...servers().filter((s) => s.emojis.length > 0),
              // TODO: Set up emoji groupings and put them in the scroller like other platforms do
              {
                type: "section",
                id: "default",
                symbol: "mood",
                fill: true,
              } as SidebarSection,
            ]}
            scrollTarget={serverScrollTargetElement}
            itemSize={{ height: 40 }}
          >
            {(props) => (
              <ServerItem
                style={props.style}
                tabIndex={props.tabIndex}
                item={props.item}
                onClick={() => {
                  setFilter("");
                  const asSection = props.item as SidebarSection;
                  const isSection = asSection.type === "section";
                  const asServer = props.item as Server;

                  const idx = items().findIndex((item) => {
                    if (isSection) {
                      return item.t === 3 && item.id === asSection.id;
                    }
                    return item.t === 0 && item.server.id === asServer.id;
                  });
                  if (idx !== -1 && emojiScrollTargetElement) {
                    emojiScrollTargetElement.scrollTop =
                      Math.floor(idx / colCount()) * 40;
                  }
                }}
              />
            )}
          </VirtualContainer>
        </div>

        <EmojiListColumn>
          <div
            ref={emojiScrollTargetElement}
            use:invisibleScrollable={{
              class: scrollContainer({ component: "emoji" }),
            }}
          >
            <VirtualContainer
              items={items()}
              scrollTarget={emojiScrollTargetElement}
              itemSize={{ height: 40, width: 40 }}
              crossAxisCount={colCount}
            >
              {EmojiItem}
            </VirtualContainer>
          </div>

          <EmojiPreviewBar>
            <Show when={hoveredItem()}>
              {(item) => (
                <>
                  <Row align gap="sm" style={{ flex: 1, "min-width": 0 }}>
                    <PreviewEmoji>
                      <Switch>
                        <Match when={item().t === 2}>
                          <img src={(item() as Item & { t: 2 }).emoji.url} />
                        </Match>
                        <Match when={item().t === 4}>
                          <UnicodeEmoji
                            emoji={(item() as Item & { t: 4 }).text}
                            pack={settings.getValue("appearance:unicode_emoji")}
                          />
                        </Match>
                      </Switch>
                    </PreviewEmoji>
                    <div>
                      <PreviewName>
                        <Switch>
                          <Match when={item().t === 2}>
                            <Row align gap="sm">
                              <Show
                                when={(item() as Item & { t: 2 }).favourited}
                              >
                                <Symbol fill={true}>star</Symbol>
                              </Show>
                              <span>
                                :{(item() as Item & { t: 2 }).emoji.name}:
                              </span>
                            </Row>
                          </Match>
                          <Match when={item().t === 4}>
                            <Row align gap="sm">
                              <Show
                                when={(item() as Item & { t: 4 }).favourited}
                              >
                                <Symbol fill={true}>star</Symbol>
                              </Show>
                              <span>:{(item() as Item & { t: 4 }).name}:</span>
                            </Row>
                          </Match>
                        </Switch>
                      </PreviewName>
                      <Show when={item().t === 2}>
                        <PreviewFrom>
                          <Trans>from </Trans>
                          <strong>
                            {(() => {
                              const parent = (item() as Item & { t: 2 }).emoji
                                .parent;
                              return parent.type === "Server"
                                ? (client().servers.get(parent.id)?.name ??
                                    t`Unknown Server`)
                                : t`Unknown Server`;
                            })()}
                          </strong>
                        </PreviewFrom>
                      </Show>
                    </div>
                  </Row>

                  {/* Extracted Server Avatar logic */}
                  <Show
                    when={
                      item().t === 2 &&
                      (item() as Item & { t: 2 }).emoji.parent.type === "Server"
                    }
                  >
                    {(() => {
                      const parent = (item() as Item & { t: 2 }).emoji.parent;

                      const server =
                        parent.type === "Server"
                          ? client().servers.get(parent.id)
                          : null;

                      return (
                        <Avatar
                          size={24}
                          src={server?.animatedIconURL}
                          fallback={server?.name ?? ""}
                        />
                      );
                    })()}
                  </Show>
                </>
              )}
            </Show>
          </EmojiPreviewBar>
        </EmojiListColumn>
      </Row>
    </Stack>
  );
}
