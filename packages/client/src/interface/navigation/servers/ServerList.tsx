import { useLingui } from "@lingui/solid/macro";
import { useClient } from "@murphy/client";
import { useDevice } from "@murphy/common";
import { DOWNLOAD_PAGE, isInApp } from "@murphy/common/lib/brand";
import { KeybindAction, createKeybind } from "@murphy/keybinds";
import { Channel, Server, User } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { useNavigate } from "@murphy/routing";
import { ResolvedEntry, useState } from "@murphy/state";
import { LAYOUT_SECTIONS } from "@murphy/state/stores/Layout";
import { Avatar, Column, Symbol, Text, Unreads, UserStatus } from "@murphy/ui";
import { Tooltip } from "@murphy/ui/components/floating";
import {
  Accessor,
  For,
  JSX,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
} from "solid-js";
import { Portal } from "solid-js/web";
import { UserMenu } from "./UserMenu";
import { RailEntry, createRailDrag } from "./railDrag";
import { FolderEntry, FolderPreview } from "./serverList/FolderEntry";
import { ServerEntry } from "./serverList/ServerEntry";
import { railGhost, railInsertion } from "./serverList/drag";
import {
  LineDivider,
  ServerListBase,
  Shadow,
  entryContainer,
  listBase,
  srOnly,
} from "./serverList/styles";

interface Props {
  /**
   * Ordered server list
   */
  orderedServers: Server[];

  /**
   * Server list grouped into folders, for rendering
   */
  orderedEntries: ResolvedEntry[];

  /**
   * Set ordering of top-level entries
   * @param ids List of IDs
   */
  setServerOrder: (ids: string[]) => void;

  /**
   * Unread conversations list
   */
  unreadConversations: Channel[];

  /**
   * Current logged in user
   */
  user: User;

  /**
   * Selected server id
   */
  selectedServer: Accessor<string | undefined>;

  /**
   * Create or join server
   */
  onCreateOrJoinServer(): void;

  /**
   * Menu generator
   */
  menuGenerator: (target: Server | Channel) => JSX.Directives["floating"];
}

/**
 * Server list sidebar component
 */
export const ServerList = (props: Props) => {
  const state = useState();
  const client = useClient();
  const navigate = useNavigate();
  const { isMobile, hasCoarsePointer } = useDevice();
  const { openModal } = useModals();
  const { t } = useLingui();

  const navigateServer = (byOffset: number) => {
    const serverId = props.selectedServer();
    if (serverId == null && props.orderedServers.length) {
      if (byOffset === 1) {
        navigate(`/server/${props.orderedServers[0].id}`);
      } else {
        navigate(
          `/server/${props.orderedServers[props.orderedServers.length - 1].id}`,
        );
      }
      return;
    }

    const currentServerIndex = props.orderedServers.findIndex(
      (server) => server.id === serverId,
    );

    const nextIndex = currentServerIndex + byOffset;

    if (nextIndex === -1) {
      return navigate("/app");
    }

    // this will wrap the index around
    const nextServer = props.orderedServers.at(
      nextIndex % props.orderedServers.length,
    );

    if (nextServer) {
      navigate(`/server/${nextServer.id}`);
    }
  };

  createKeybind(KeybindAction.NAVIGATION_SERVER_UP, () => navigateServer(-1));
  createKeybind(KeybindAction.NAVIGATION_SERVER_DOWN, () => navigateServer(1));

  /** The user panel sits at the bottom of the sidebar */
  const sidebarOpen = () =>
    state.layout.getSectionState(LAYOUT_SECTIONS.PRIMARY_SIDEBAR, true);

  const homeNotifications = createMemo(() => {
    return client().users.filter((user) => user.relationship === "Incoming")
      .length;
  });

  const showUnreadConversations = createMemo(() => {
    return state.settings.getValue("accessibility:show_unread_conversations");
  });

  // Ref for floating menu
  const [menuButton, setMenuButton] = createSignal<HTMLDivElement>();

  let rail!: HTMLDivElement;

  /**
   * Fold an entry into another
   */
  function fold(target: string, incoming: string) {
    const entries = props.orderedEntries;

    const entry = entries.find((item) => item.id === target);
    if (!entry) return;

    const ids = entries.map((item) => item.id).filter((id) => id !== incoming);

    if (entry.type === "folder") {
      state.ordering.addToFolder(entry.folder.id, incoming);
    } else {
      const folderId = state.ordering.createFolder(t`New folder`, [
        target,
        incoming,
      ]);

      const at = ids.indexOf(target);
      if (at !== -1) {
        ids[at] = folderId;
      }
    }

    props.setServerOrder(ids);
  }

  /**
   * Move an entry to a new position
   */
  function place(moved: string, before?: string, parent?: string) {
    const currentOrder = props.orderedEntries.map((entry) => entry.id);
    const ids = currentOrder.filter((id) => id !== moved);

    if (parent) {
      state.ordering.placeInFolder(parent, moved, before);
      props.setServerOrder(ids);
      return;
    }

    if (state.ordering.folderOf(moved)) {
      state.ordering.removeFromFolder(moved);
    }

    const at = before ? ids.indexOf(before) : -1;
    const index = at === -1 ? ids.length : at;

    const newOrder = [...ids.slice(0, index), moved, ...ids.slice(index)];

    if (
      newOrder.length === currentOrder.length &&
      newOrder.every((id, i) => id === currentOrder[i])
    ) {
      return;
    }

    props.setServerOrder(newOrder);
  }

  const drag = createRailDrag({
    entries: (): RailEntry[] =>
      props.orderedEntries.flatMap<RailEntry>((entry) =>
        entry.type === "folder"
          ? [
              { id: entry.id, kind: "folder" as const },
              // members are only draggable while you can see them
              ...(entry.folder.collapsed
                ? []
                : entry.servers.map((server) => ({
                    id: server.id,
                    kind: "server" as const,
                    parent: entry.id,
                  }))),
            ]
          : [{ id: entry.id, kind: "server" as const }],
      ),
    container: () => rail,
    label: (id) => {
      for (const entry of props.orderedEntries) {
        if (entry.id === id)
          return entry.type === "folder"
            ? entry.folder.name || t`Folder`
            : entry.server.name;

        if (entry.type !== "folder") continue;

        const member = entry.servers.find((server) => server.id === id);
        if (member) return member.name;
      }
    },
    //TODO - No server ordering on mobile due to usability issue
    //Consider adding a way to enable reordering in user settings
    disabled: () => isMobile || hasCoarsePointer,
    onFold: fold,
    onMove: (moved, before, parent) => place(moved, before, parent),
  });

  /**
   * Entry currently being dragged, if any
   */
  const heldEntry = () => {
    if (!drag.pointer()) return undefined;

    const id = drag.dragging();
    const top = props.orderedEntries.find((entry) => entry.id === id);
    if (top) return top;

    // a server being dragged out of an expanded folder
    for (const entry of props.orderedEntries) {
      if (entry.type !== "folder") continue;

      const server = entry.servers.find((member) => member.id === id);
      if (server) return { type: "server", id, server } as ResolvedEntry;
    }
  };

  /**
   * Whether the drop would land after every entry
   */
  const insertionAtEnd = () => {
    const intent = drag.intent();
    return intent?.type === "move" && intent.before === undefined;
  };

  return (
    <ServerListBase>
      <div use:invisibleScrollable={{ direction: "y", class: listBase() }}>
        <a
          class={entryContainer({
            indicator: !props.selectedServer() ? "selected" : undefined,
          })}
          href="/app"
          use:floating={{
            tooltip: {
              content:
                homeNotifications() > 0
                  ? t`You have ${homeNotifications()} pending friend requests.`
                  : t`Home`,
              placement: "right",
            },
          }}
        >
          <Avatar
            shape="circle"
            size={42}
            fallback={<Symbol fill>home</Symbol>}
            holepunch={homeNotifications() ? "top-right" : undefined}
            overlay={
              <Show when={homeNotifications()}>
                <Unreads.Graphic
                  unread={homeNotifications() !== 0}
                  count={homeNotifications()}
                />
              </Show>
            }
          />
        </a>
        <Show when={!sidebarOpen()}>
          <Tooltip
            placement="right"
            content={() => (
              <Column>
                <span>{props.user.username}</span>
                <Text class="label" size="small">
                  {props.user.presence}
                </Text>
              </Column>
            )}
            aria={props.user.username}
          >
            <a ref={setMenuButton} class={entryContainer()}>
              <Avatar
                size={42}
                src={props.user.avatarURL}
                holepunch={"bottom-right"}
                overlay={<UserStatus.Graphic status={props.user.presence} />}
                interactive
              />
            </a>
            <UserMenu anchor={menuButton} />
          </Tooltip>
        </Show>
        <Show when={showUnreadConversations()}>
          <For each={props.unreadConversations.slice(0, 9)}>
            {(conversation) => (
              <Tooltip placement="right" content={conversation.displayName}>
                <a
                  class={entryContainer()}
                  use:floating={props.menuGenerator(conversation)}
                  href={`/channel/${conversation.id}`}
                >
                  <Avatar
                    size={42}
                    // TODO: fix this
                    src={conversation.iconURL}
                    holepunch={conversation.unread ? "top-right" : "none"}
                    overlay={
                      <>
                        <Show when={conversation.unread}>
                          <Unreads.Graphic
                            count={conversation.mentions?.size ?? 0}
                            unread
                          />
                        </Show>
                      </>
                    }
                    fallback={
                      conversation.name ?? conversation.recipient?.username
                    }
                    interactive
                  />
                </a>
              </Tooltip>
            )}
          </For>
          <Show when={props.unreadConversations.length > 9}>
            <a class={entryContainer()} href={`/`}>
              <Avatar
                size={42}
                fallback={<>+{props.unreadConversations.length - 9}</>}
              />
            </a>
          </Show>
        </Show>
        <LineDivider />
        <div ref={rail}>
          <For each={props.orderedEntries}>
            {(entry) => (
              <Switch>
                <Match when={entry?.type === "server" && entry}>
                  {(item) => (
                    <ServerEntry
                      server={item().server}
                      selectedServer={props.selectedServer}
                      menuGenerator={props.menuGenerator}
                      drag={drag}
                    />
                  )}
                </Match>
                <Match when={entry?.type === "folder" && entry}>
                  {(item) => (
                    <FolderEntry
                      entry={item()}
                      selectedServer={props.selectedServer}
                      menuGenerator={props.menuGenerator}
                      drag={drag}
                    />
                  )}
                </Match>
              </Switch>
            )}
          </For>
          <Show when={insertionAtEnd()}>
            <div class={railInsertion} style={{ position: "relative" }} />
          </Show>
        </div>
        <div aria-live="polite" class={srOnly}>
          {drag.status()}
        </div>
        <Show when={heldEntry()}>
          {(held) => (
            <Portal mount={document.getElementById("floating")!}>
              <div
                class={railGhost}
                style={{
                  left: `${(drag.pointer()?.x ?? 0) - 21}px`,
                  top: `${(drag.pointer()?.y ?? 0) - 21}px`,
                }}
              >
                <Switch>
                  <Match when={held().type === "server" && held()}>
                    {(item) => (
                      <Avatar
                        size={42}
                        src={(item() as { server: Server }).server.iconURL}
                        fallback={(item() as { server: Server }).server.name}
                        shape="circle"
                      />
                    )}
                  </Match>
                  <Match when={held().type === "folder" && held()}>
                    {(item) => (
                      <Avatar
                        size={42}
                        shape="circle"
                        fallback={
                          <FolderPreview
                            servers={(item() as { servers: Server[] }).servers}
                            colour={
                              (item() as { folder: { colour?: string } }).folder
                                .colour
                            }
                          />
                        }
                      />
                    )}
                  </Match>
                </Switch>
              </div>
            </Portal>
          )}
        </Show>
        <Tooltip placement="right" content={t`Create or join a server`}>
          <a
            class={entryContainer()}
            onClick={() => props.onCreateOrJoinServer()}
          >
            <Avatar size={42} fallback={<Symbol>add</Symbol>} shape="circle" />
          </a>
        </Tooltip>
        <Tooltip placement="right" content={t`Discover`}>
          <a class={entryContainer()} href="/discover">
            <Avatar
              size={42}
              fallback={<Symbol>travel_explore</Symbol>}
              shape="circle"
            />
          </a>
        </Tooltip>
        <Show when={!isInApp()}>
          <Tooltip placement="right" content={t`Get the app`}>
            <a
              class={entryContainer()}
              href={DOWNLOAD_PAGE}
              target="_blank"
              aria-label={t`Get the app`}
            >
              <Avatar
                size={42}
                fallback={<Symbol>download</Symbol>}
                shape="circle"
              />
            </a>
          </Tooltip>
        </Show>
      </div>
      <Shadow>
        <div />
      </Shadow>
      <Show when={!sidebarOpen()}>
        <Tooltip placement="right" content={t`Settings`}>
          <a
            class={entryContainer()}
            onClick={() => openModal({ type: "settings", config: "user" })}
          >
            <Avatar
              size={42}
              fallback={<Symbol fill>settings</Symbol>}
              shape="circle"
              interactive
            />
          </a>
        </Tooltip>
      </Show>
    </ServerListBase>
  );
};
