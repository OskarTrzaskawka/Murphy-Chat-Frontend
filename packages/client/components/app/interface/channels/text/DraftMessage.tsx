import { For, Match, Show, Switch } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import type { Channel } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { useClient, useUser } from "@murphy/client";
import { useError } from "@murphy/i18n";
import { parseVoiceMessage } from "@murphy/lib/voiceMessage";
import { Markdown } from "@murphy/markdown";
import { userInformation } from "@murphy/markdown/users";
import { useState } from "@murphy/state";
import type { UnsentMessage } from "@murphy/state/stores/Draft";
import {
  Avatar,
  MessageContainer,
  MessageReply,
  SizedContent,
  Text,
  Username,
} from "@murphy/ui";

import { DraftMessageContextMenu } from "../../../menus/DraftMessageContextMenu";

interface Props {
  draft: UnsentMessage;
  channel: Channel;
  tail?: boolean;
}

/**
 * Unsent message preview
 */
export function DraftMessage(props: Props) {
  const user = useUser();
  const state = useState();
  const client = useClient();
  const translateError = useError();
  const userInfo = () => userInformation(user(), props.channel.server?.member);

  return (
    <MessageContainer
      tail={
        props.tail && (!props.draft.replies || props.draft.replies.length === 0)
      }
      avatar={<Avatar src={userInfo().avatar} size={36} />}
      timestamp={
        props.draft.status === "sending" ? (
          <Trans>Sending...</Trans>
        ) : props.draft.status === "failed" ? (
          props.channel.recipient &&
          props.channel.recipient.relationship !== "Friend" ? (
            <Trans>
              Failed to send. This person may only take messages from friends.
            </Trans>
          ) : (
            <Trans>Failed to send</Trans>
          )
        ) : (
          <Trans>Unsent message</Trans>
        )
      }
      sendStatus={props.draft.status === "sending" ? "sending" : "failed"}
      username={<Username username={userInfo().username} />}
      header={
        <For each={props.draft.replies}>
          {(reply) => (
            <MessageReply
              message={client().messages.get(reply.id)}
              mention={reply.mention}
            />
          )}
        </For>
      }
      contextMenu={() => (
        <DraftMessageContextMenu draft={props.draft} channel={props.channel} />
      )}
      compact={state.settings.getValue("appearance:compact_mode")}
    >
      <BreakText>
        <Show
          when={parseVoiceMessage(props.draft.content)}
          fallback={<Markdown content={props.draft.content!} />}
        >
          <Trans>Voice message</Trans>
        </Show>
      </BreakText>
      <Show when={props.draft.status === "failed" && props.draft.error}>
        {(type) => (
          <Reason role="alert">{translateError({ type: type() })}</Reason>
        )}
      </Show>
      <For each={props.draft.files}>
        {(id) => {
          const file = state.draft.getFile(id);
          const spoiler = () => state.draft.isFileSpoiler(id);

          return (
            <>
              <Text class="label">
                <Trans>
                  Uploading {file.file.name}:{" "}
                  {(file.uploadProgress[0]() * 100).toFixed()}%
                </Trans>
              </Text>
              <Switch>
                <Match when={file.dimensions}>
                  <SizedContent
                    width={file.dimensions![0]}
                    height={file.dimensions![1]}
                  >
                    <PreviewWrapper>
                      <PreviewImage src={file.dataUri} spoiler={spoiler()} />
                      <Show when={spoiler()}>
                        <SpoilerLabel>
                          <Trans>Spoiler</Trans>
                        </SpoilerLabel>
                      </Show>
                    </PreviewWrapper>
                  </SizedContent>
                </Match>
              </Switch>
            </>
          );
        }}
      </For>
    </MessageContainer>
  );
}

/**
 * Break all text and prevent overflow from math blocks
 */
const BreakText = styled("div", {
  base: {
    wordBreak: "break-word",

    "& .math": {
      overflowX: "auto",
      overflowY: "hidden",
      maxHeight: "100vh",
    },
  },
});

/**
 * Positioning context for the image + spoiler label, independent of whatever
 * SizedContent itself does internally
 */
const PreviewWrapper = styled("div", {
  base: {
    position: "relative",
    display: "grid",

    "& > img": {
      gridArea: "1 / 1",
    },
  },
});

/**
 * Attachment preview image, blurred while marked as spoiler
 */
const PreviewImage = styled("img", {
  base: {
    display: "block",
    width: "100%",
    height: "100%",
    transition: "var(--transitions-fast) filter",
  },
  variants: {
    spoiler: {
      true: {
        filter: "blur(28px)",
      },
    },
  },
});

/**
 * Centered label shown over a spoiler-marked upload preview
 */
const SpoilerLabel = styled("div", {
  base: {
    position: "absolute",
    top: "50%",
    left: "50%",
    zIndex: 2,
    transform: "translate(-50%, -50%)",

    padding: "4px var(--gap-sm)",
    borderRadius: "var(--borderRadius-lg)",
    border: "none",

    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface)",

    textTransform: "uppercase",
  },
});

const Reason = styled("p", {
  base: {
    margin: "2px 0 0",
    fontSize: "0.85rem",
    color: "var(--md-sys-color-error)",
  },
});
