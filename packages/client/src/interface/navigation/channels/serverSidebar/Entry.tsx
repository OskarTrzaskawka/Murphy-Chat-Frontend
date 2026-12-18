import { useLingui } from "@lingui/solid/macro";
import { getChannelIcon, useDevice } from "@murphy/common";
import type { Channel } from "@murphy/lib";
import { threadsInList } from "@murphy/lib/threads";
import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import {
  isDoubleClickJoinAvailable,
  shouldJoinOnDoubleClick,
  useVoice,
} from "@murphy/rtc";
import { useState } from "@murphy/state";
import { Column, MenuButton, OverflowingText, Symbol } from "@murphy/ui";
import { VoiceChannelPreview } from "@murphy/ui/components/features/voice/VoiceChannelPreview";
import { For, Show, createMemo } from "solid-js";
import { styled } from "styled-system/jsx";
import { type Props } from "../ServerSidebar";

/**
 * Server channel entry
 */
export function Entry(
  props: {
    channel: Channel;
    active: boolean;
    channelId: string | undefined;
  } & Pick<Props, "menuGenerator">,
) {
  const state = useState();
  const voice = useVoice();
  const { t } = useLingui();
  const { openModal } = useModals();
  const { isMobile, hasCoarsePointer } = useDevice();

  const canEditChannel = createMemo(() =>
    (["ManageChannel", "ManagePermissions", "ManageWebhooks"] as const).some(
      (perm) => props.channel.server?.havePermission(perm),
    ),
  );

  const canInvite = createMemo(() =>
    props.channel.server?.havePermission("InviteOthers"),
  );

  const alertState = createMemo(
    () =>
      !props.active &&
      props.channel.unread &&
      (props.channel.mentions?.size || true),
  );

  const inCall = () => props.channel.id === voice.channel()?.id;

  /**
   * Join the voice channel on double click, if enabled in voice settings
   */
  const joinOnDoubleClick = () => {
    const shouldJoin = shouldJoinOnDoubleClick({
      available: isDoubleClickJoinAvailable({ isMobile, hasCoarsePointer }),
      enabled: state.voice.joinOnDoubleClick,
      isVoice: props.channel.isVoice,
      inCall: inCall(),
      canConnect: props.channel.havePermission("Connect"),
    });

    if (shouldJoin) voice.connect(props.channel);
  };

  const attentionState = createMemo(() =>
    props.active
      ? "selected"
      : inCall()
        ? "active"
        : state.notifications.isChannelMuted(props.channel)
          ? "muted"
          : props.channel.unread
            ? "active"
            : "normal",
  );

  return (
    <Column gap="sm">
      <MenuButton
        href={`/server/${props.channel.serverId}/channel/${props.channel.id}`}
        use:floating={props.menuGenerator(props.channel)}
        onDblClick={joinOnDoubleClick}
        size="normal"
        data-unread={props.channel.unread ? "" : undefined}
        data-mentions={props.channel.mentions?.size || undefined}
        alert={alertState()}
        attention={attentionState()}
        icon={
          <>
            <Symbol
              color={
                inCall()
                  ? props.active
                    ? "var(--md-sys-color-on-primary-container)"
                    : "var(--md-sys-color-primary)"
                  : undefined
              }
            >
              {getChannelIcon(props.channel)}
            </Symbol>
            <Show when={props.channel.icon}>
              <ChannelIcon
                src={props.channel.iconURL}
                css={{ marginEnd: "0.2em" }}
              />
            </Show>
          </>
        }
        actions={
          <Show when={!isMobile}>
            <Show when={canInvite()}>
              <a
                use:floating={{
                  tooltip: { placement: "top", content: t`Create Invite` },
                }}
                onClick={(e) => {
                  e.preventDefault();
                  openModal({
                    type: "create_invite",
                    channel: props.channel,
                  });
                }}
              >
                <Symbol size={16} fill>
                  person_add
                </Symbol>
              </a>
            </Show>
            <Show when={canEditChannel()}>
              <a
                use:floating={{
                  tooltip: { placement: "top", content: t`Edit Channel` },
                }}
                onClick={(e) => {
                  e.preventDefault();
                  openModal({
                    type: "settings",
                    config: "channel",
                    context: props.channel,
                  });
                }}
              >
                <Symbol size={16} fill>
                  settings
                </Symbol>
              </a>
            </Show>
          </Show>
        }
      >
        <OverflowingText>
          <TextWithEmoji content={props.channel.name!} />
        </OverflowingText>
      </MenuButton>

      <VoiceChannelPreview channel={props.channel} />

      <For each={threadsInList(props.channel, props.channelId)}>
        {(thread) => (
          <ThreadRow>
            <MenuButton
              href={thread.path}
              use:floating={props.menuGenerator(thread)}
              size="thin"
              data-unread={thread.unread ? "" : undefined}
              data-mentions={thread.mentions?.size || undefined}
              alert={
                thread.id !== props.channelId &&
                thread.unread &&
                (thread.mentions?.size || true)
              }
              attention={
                thread.id === props.channelId
                  ? "selected"
                  : state.notifications.isChannelMuted(thread)
                    ? "muted"
                    : thread.unread
                      ? "active"
                      : "normal"
              }
              icon={<Symbol size={18}>{getChannelIcon(thread)}</Symbol>}
            >
              <OverflowingText>
                <TextWithEmoji content={thread.name} />
              </OverflowingText>
            </MenuButton>
          </ThreadRow>
        )}
      </For>
    </Column>
  );
}

const ThreadRow = styled("div", {
  base: {
    marginInlineStart: "24px",
    "& > *": { width: "auto" },
  },
});

/**
 * Channel icon styling
 */
const ChannelIcon = styled("img", {
  base: {
    width: "16px",
    height: "16px",
    objectFit: "contain",
  },
});
