import { Trans } from "@lingui/solid/macro";
import { Component, Match, Show, Switch, createMemo } from "solid-js";

import { Channel } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useDevice } from "@murphy/common";
import { Navigate, useParams } from "@murphy/routing";

import { ViewAsBanner } from "../navigation/channels/ViewAsBanner";
import { AgeGate } from "./AgeGate";
import { TextChannel } from "./text/TextChannel";
import { ForumChannel } from "./threads/ForumChannel";

/**
 * Channel layout
 */
const Base = styled("div", {
  base: {
    minWidth: 0,
    flexGrow: 1,
    display: "flex",
    position: "relative",
    flexDirection: "column",
  },
});

export interface ChannelPageProps {
  channel: Channel;
}

const TEXT_CHANNEL_TYPES: Channel["type"][] = [
  "TextChannel",
  "DirectMessage",
  "Group",
  "SavedMessages",
];

/**
 * Channel component
 */
export const ChannelPage: Component = () => {
  const params = useParams();
  const client = useClient();
  const device = useDevice();
  const channel = createMemo(() => client()!.channels.get(params.channel!)!);

  return (
    <Base>
      <Show when={device.layout() === "phone" && channel()?.server}>
        <ViewAsBanner server={channel().server!} compact />
      </Show>
      <Switch fallback={<Trans>This kind of channel can't be shown.</Trans>}>
        <Match when={!channel()}>
          <Navigate href={"../.."} />
        </Match>
        <Match when={!channel().isVisible}>
          <Navigate href={`/server/${channel().serverId}`} />
        </Match>
        <Match when={TEXT_CHANNEL_TYPES.includes(channel()!.type)}>
          <AgeGate
            enabled={channel().mature}
            contentId={channel().id}
            contentName={"#" + channel().name}
            contentType="channel"
          >
            <Show
              when={channel().isForum}
              fallback={<TextChannel channel={channel()} />}
            >
              <ForumChannel channel={channel()} />
            </Show>
          </AgeGate>
        </Match>
        {/* <Match when={channel()!.type === "VoiceChannel"}>
            <Header placement="primary">
              <ChannelHeader channel={channel()} />
            </Header>
          </Match> */}
      </Switch>
    </Base>
  );
};
