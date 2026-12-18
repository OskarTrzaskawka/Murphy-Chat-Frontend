import { Plural, Trans } from "@lingui/solid/macro";
import { useClient, useUser } from "@murphy/client";
import { BRAND, DOWNLOAD_PAGE, isInApp } from "@murphy/common/lib/brand";
import { Channel } from "@murphy/lib";
import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { useSupportServer } from "@murphy/modal/supportServer";
import { useNavigate } from "@murphy/routing";
import { useVoice } from "@murphy/rtc";
import { useState } from "@murphy/state";
import { Button, Header, Symbol } from "@murphy/ui";
import { createMemo, For, Show } from "solid-js";
import contours from "../../public/assets/brand/contours.svg";
import { HeaderIcon } from "./common/CommonHeader";
import { channelLabel, ChannelRow, UserRow } from "./home/rows";
import {
  Actions,
  Base,
  Card,
  Cards,
  Content,
  Empty,
  Hero,
  Scroller,
} from "./home/styles";

/** Most rows to show in a card before it gets too long to scan */
const MAX_ROWS = 8;

/**
 * Home page: who is talking right now and what is waiting for you
 */
export function HomePage() {
  const { openModal, showError } = useModals();
  const navigate = useNavigate();
  const client = useClient();
  const user = useUser();
  const state = useState();
  const voice = useVoice();
  const openSupportServer = useSupportServer();

  /** Voice channel with the most people in it, ignoring one you're already in */
  const liveChannel = createMemo(() => {
    let best: Channel | undefined;
    for (const channel of client().channels.values()) {
      const size = channel.voiceParticipants.size;
      if (
        size > (best?.voiceParticipants.size ?? 0) &&
        !channel.voiceParticipants.has(user()!.id)
      )
        best = channel;
    }
    return best;
  });

  const requests = createMemo(() =>
    client().users.filter((user) => user.relationship === "Incoming"),
  );

  const unread = createMemo(() => [
    ...state.ordering
      .orderedConversations(client())
      .filter((channel) => channel.unread && channel.type !== "SavedMessages"),
    ...state.ordering
      .orderedServers(client())
      .flatMap((server) => [...server.channels, ...server.threads])
      .filter(
        (channel) =>
          channel.mentions?.size &&
          !state.notifications.isChannelMuted(channel),
      ),
  ]);

  const onlineFriends = createMemo(() =>
    client()
      .users.filter((user) => user.relationship === "Friend" && user.online)
      .sort((a, b) => a.displayName.localeCompare(b.displayName)),
  );

  return (
    <Base>
      <Header placement="primary">
        <HeaderIcon>
          <Symbol size={22} fill>
            home
          </Symbol>
        </HeaderIcon>
        <Trans>Home</Trans>
      </Header>
      <Scroller
        use:scrollable
        style={{ "background-image": `url("${contours}")` }}
      >
        <Content>
          <Hero>
            <Show
              when={liveChannel()}
              fallback={
                <>
                  <h1>
                    <Trans>Hi, {user()?.displayName}</Trans>
                  </h1>
                  <p>
                    <Trans>
                      Nobody is in voice right now. Start something.
                    </Trans>
                  </p>
                </>
              }
            >
              {(channel) => (
                <>
                  <h1>
                    <Plural
                      value={channel().voiceParticipants.size}
                      one="# person is in voice"
                      other="# people are in voice"
                    />
                  </h1>
                  <p>
                    <TextWithEmoji content={channelLabel(channel())} />
                  </p>
                </>
              )}
            </Show>
            <Actions>
              <Show when={liveChannel()}>
                {(channel) => (
                  <Button
                    onPress={() => {
                      navigate(channel().path);
                      voice.connect(channel());
                    }}
                  >
                    <Symbol size={20}>headphones</Symbol>
                    <Trans>Join voice</Trans>
                  </Button>
                )}
              </Show>
              <Button
                variant={liveChannel() ? "tonal" : "filled"}
                onPress={() =>
                  openModal({
                    type: "create_group_or_server",
                    client: client(),
                  })
                }
              >
                <Symbol size={20}>add</Symbol>
                <Trans>Create a group or server</Trans>
              </Button>
              <Button variant="tonal" onPress={() => navigate("/friends")}>
                <Symbol size={20}>group</Symbol>
                <Trans>Friends</Trans>
              </Button>
              <Button variant="tonal" onPress={() => navigate("/discover")}>
                <Symbol size={20}>travel_explore</Symbol>
                <Trans>Discover</Trans>
              </Button>
              <Show when={!isInApp()}>
                <Button
                  variant="tonal"
                  onPress={() => window.open(DOWNLOAD_PAGE, "_blank")}
                >
                  <Symbol size={20}>download</Symbol>
                  <Trans>Get the app</Trans>
                </Button>
              </Show>
              <Show when={BRAND.supportInvite}>
                <Button variant="tonal" onPress={openSupportServer}>
                  <Symbol size={20}>support</Symbol>
                  <Trans>Murphy Chat server</Trans>
                </Button>
              </Show>
            </Actions>
          </Hero>

          <Cards>
            <Card>
              <h2>
                <Trans>Waiting for you</Trans>
              </h2>
              <For each={requests().slice(0, MAX_ROWS)}>
                {(request) => (
                  <UserRow
                    user={request}
                    detail={<Trans>Wants to be your friend</Trans>}
                    action={
                      <Button
                        size="sm"
                        onPress={() => request.addFriend().catch(showError)}
                      >
                        <Trans>Accept</Trans>
                      </Button>
                    }
                  />
                )}
              </For>
              <For each={unread().slice(0, MAX_ROWS)}>
                {(channel) => <ChannelRow channel={channel} />}
              </For>
              <Show when={!requests().length && !unread().length}>
                <Empty>
                  <Trans>You're all caught up.</Trans>
                </Empty>
              </Show>
            </Card>

            <Card>
              <h2>
                <Trans>Friends online now</Trans>
              </h2>
              <For
                each={onlineFriends().slice(0, MAX_ROWS)}
                fallback={
                  <Empty>
                    <Trans>None of your friends are online.</Trans>
                  </Empty>
                }
              >
                {(friend) => (
                  <UserRow
                    user={friend}
                    detail={friend.statusMessage()}
                    onClick={() =>
                      friend
                        .openDM()
                        .then((channel) => navigate(channel.path))
                        .catch(showError)
                    }
                  />
                )}
              </For>
            </Card>
          </Cards>
        </Content>
      </Scroller>
    </Base>
  );
}
