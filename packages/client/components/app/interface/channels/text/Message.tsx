import { Trans, useLingui } from "@lingui/solid/macro";
import { useClient } from "@murphy/client";
import { createIsTimedOut } from "@murphy/common/lib/createIsTimedOut";
import { isGif } from "@murphy/common/lib/gifs";
import { useTime } from "@murphy/i18n";
import { Message as MessageInterface } from "@murphy/lib";
import { voiceMessageIn } from "@murphy/lib/voiceMessage";
import { Markdown } from "@murphy/markdown";
import { startsWithPackPUA } from "@murphy/markdown/emoji/UnicodeEmoji";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import {
  Attachment,
  Avatar,
  CompositionMediaPicker,
  Embed,
  MessageContainer,
  MessageReply,
  Reactions,
  SystemMessage,
  SystemMessageIcon,
  Tooltip,
  Username,
  VoiceMessagePlayer,
  WornTag,
} from "@murphy/ui";
import { MediaPickerProps } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";
import { Symbol } from "@murphy/ui/components/utils/Symbol";
import {
  createMemo,
  createSignal,
  For,
  Match,
  onMount,
  Show,
  Switch,
} from "solid-js";
import { cva } from "styled-system/css";
import { styled } from "styled-system/jsx";
import { decodeTime } from "ulid";
import { MessageContextMenu } from "../../../menus/MessageContextMenu";
import {
  floatingUserMenus,
  floatingUserMenusFromMessage,
} from "../../../menus/UserContextMenu";
import { EditMessage } from "./EditMessage";
import { MessageContext } from "./messageContext";
import { isSelecting } from "./selection";
import { hideTranslation, translationOf } from "./translation";
export { useMessage } from "./messageContext";

/**
 * Regex for matching URLs
 */
const RE_URL =
  /[(http(s)?)://(www.)?a-zA-Z0-9@:%._+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_+.~#?&//=]*)/;

/** What two taps on a message mean */
const QUICK_REACTION = "❤️";

interface Props {
  /**
   * Message
   */
  message: MessageInterface;

  /**
   * Whether this is the tail of another message
   */
  tail?: boolean;

  /**
   * Whether to highlight this message
   */
  highlight?: boolean;

  /**
   * Whether to replace content with editor
   */
  editing?: boolean;

  /**
   * Whether this message is a link
   */
  isLink?: boolean | "hide";
}

/**
 * Render a Message with or without a tail
 */
export function Message(props: Props) {
  const dayjs = useTime();
  const state = useState();
  const { t, i18n } = useLingui();
  const client = useClient();
  const { showError } = useModals();

  const [isHovering, setIsHovering] = createSignal(false);
  const [reactPicker, setReactPicker] = createSignal<MediaPickerProps>();
  let msgRef!: HTMLDivElement;

  /**
   * Determine whether this message only contains a GIF
   */
  const isOnlyGIF = () =>
    props.message.embeds &&
    props.message.embeds.length === 1 &&
    isGif(props.message.embeds[0]) &&
    props.message.content &&
    !props.message.content.replace(RE_URL, "").length;

  /**
   * React with an emoji
   * @param emojiId Emoji
   * @param track Whether to track this as a usage
   */
  const react = (emojiId: string, track = true) => {
    if (track) {
      state.favourites.recordUse(emojiId);
    }
    return props.message.react(emojiId).catch(showError);
  };

  /**
   * Remove emoji reaction
   * @param emoji Emoji
   */
  const unreact = (emoji: string) =>
    props.message.unreact(emoji).catch(showError);

  // Derive pronouns member takes precedence over author
  const pronouns = () =>
    props.message.member?.pronouns ?? props.message.author?.pronouns;

  /** Two taps on a message react to it, a computer has the buttons for that */
  function quickReaction() {
    const { channel, interactions, reactions } = props.message;
    const allowed = interactions?.reactions as string[] | undefined;
    if (
      props.editing ||
      props.isLink ||
      props.message.systemMessage ||
      isSelecting(props.message.channelId) ||
      !channel?.havePermission("React") ||
      (interactions?.restrict_reactions && !allowed?.includes(QUICK_REACTION))
    )
      return;
    const own = (reactions as never as Map<string, Set<string>>)
      ?.get(QUICK_REACTION)
      ?.has(client().user!.id);
    void (own ? unreact(QUICK_REACTION) : react(QUICK_REACTION, false));
  }

  const translated = () => {
    const translation = translationOf(props.message);
    return typeof translation === "object" ? translation.text : undefined;
  };
  /** Name of the language that the message was written in */
  const languageName = () => {
    const translation = translationOf(props.message);
    if (typeof translation !== "object" || !translation.from) return "?";
    return new Intl.DisplayNames([i18n().locale], { type: "language" }).of(
      translation.from,
    );
  };

  /** Thread about this message */
  const thread = createMemo(() =>
    props.message.server?.threads.find(
      ({ thread }) => thread!.message === props.message.id,
    ),
  );

  const voice = createMemo(() => voiceMessageIn(props.message));

  const timedOut = createIsTimedOut(() => props.message.member?.timeout);

  const moderationPerms = createMemo(() =>
    props.message.member?.server?.member?.hasPermission(
      props.message.member!.server! ?? props.message.channel!,
      "TimeoutMembers",
    ),
  );

  /** Bots may write under another name, which has no look */
  const look = () =>
    props.message.masquerade ? undefined : props.message.author?.look;

  return (
    <MessageContext message={props.message} reactPicker={reactPicker}>
      <MessageContainer
        ref={msgRef}
        onDoubleTap={quickReaction}
        onHover={setIsHovering}
        username={
          <div
            class={nameAndTag()}
            use:floating={floatingUserMenusFromMessage(props.message)}
          >
            <Username
              username={
                props.message.masquerade?.name ??
                props.message.member?.nickname ??
                props.message.author?.displayName ??
                props.message.author?.username ??
                props.message.username
              }
              colour={props.message.roleColour!}
              look={look()}
            />
            <Show when={!props.message.masquerade && props.message.author?.tag}>
              {(tag) => <WornTag tag={tag()} />}
            </Show>
          </div>
        }
        avatar={
          <div
            class={avatarContainer()}
            use:floating={floatingUserMenusFromMessage(props.message)}
          >
            <Avatar
              size={36}
              src={
                isHovering()
                  ? props.message.animatedAvatarURL
                  : props.message.avatarURL
              }
              look={look()}
              live={isHovering()}
            />
          </div>
        }
        pronouns={pronouns()}
        contextMenu={
          props.editing
            ? undefined
            : () => (
                <MessageContextMenu
                  message={props.message}
                  reactPicker={reactPicker}
                />
              )
        }
        timestamp={props.message.createdAt}
        edited={props.message.editedAt}
        mentioned={props.message.mentioned}
        highlight={props.highlight}
        editing={props.editing}
        isLink={props.isLink}
        tail={props.tail || state.settings.getValue("appearance:compact_mode")}
        header={
          <For each={props.message.replyIds}>
            {(reply_id) => {
              /**
               * Signal the actual message
               */
              const message = () => client().messages.get(reply_id);

              onMount(() => {
                if (!message()) {
                  props.message.channel!.fetchMessage(reply_id);
                }
              });

              return (
                <MessageReply
                  mention={props.message.mentionIds?.includes(
                    message()!.authorId!,
                  )}
                  message={message()}
                />
              );
            }}
          </For>
        }
        info={
          <Switch fallback={<div />}>
            <Match when={props.message.iconRole}>
              <Tooltip
                content={t`Role: ${props.message.iconRole!.name}`}
                placement="top"
                click
              >
                <Avatar
                  size={16}
                  shape="rounded-square"
                  src={props.message.iconRole!.icon?.previewUrl}
                />
              </Tooltip>
            </Match>
            <Match
              when={
                props.message.masquerade &&
                props.message.authorId === "01FHGJ3NPP7XANQQH8C2BE44ZY"
              }
            >
              <Tooltip
                content={t`Message was sent on another platform`}
                placement="top"
              >
                <Symbol size={16}>link</Symbol>
              </Tooltip>
            </Match>
            <Match when={props.message.author?.privileged}>
              <Tooltip content={t`Official Communication`} placement="top">
                <Symbol size={16}>brightness_alert</Symbol>
              </Tooltip>
            </Match>
            <Match when={props.message.author?.bot}>
              <Tooltip content={t`Bot`} placement="top">
                <Symbol size={16} fill>
                  smart_toy
                </Symbol>
              </Tooltip>
            </Match>
            <Match when={props.message.webhook}>
              <Tooltip content={t`Webhook`} placement="top">
                <Symbol size={16} fill>
                  cloud
                </Symbol>
              </Tooltip>
            </Match>
            <Match when={props.message.isSuppressed}>
              <Tooltip content={t`Silent`} placement="top">
                <Symbol size={16} fill>
                  notifications_off
                </Symbol>
              </Tooltip>
            </Match>
            <Match when={timedOut() && moderationPerms()}>
              <Tooltip
                content={t`Timed Out until ${props.message.member!.timeout!.toLocaleString()}`}
                placement="top"
              >
                <Symbol size={16} color="var(--md-sys-color-error)">
                  timer_off
                </Symbol>
              </Tooltip>
            </Match>
            <Match
              when={
                props.message.authorId &&
                dayjs().diff(decodeTime(props.message.authorId), "day") < 1
              }
            >
              <NewUser>
                <Tooltip content={t`New to Murphy Chat`} placement="top">
                  <Symbol size={16} fill>
                    spa
                  </Symbol>
                </Tooltip>
              </NewUser>
            </Match>
            <Match
              when={
                props.message.member &&
                dayjs().diff(props.message.member.joinedAt, "day") < 1
              }
            >
              <NewUser>
                <Tooltip content={t`New to the server`} placement="top">
                  <Symbol size={16}>spa</Symbol>
                </Tooltip>
              </NewUser>
            </Match>
            {/* <Match when={props.message.authorId === "01EX2NCWQ0CHS3QJF0FEQS1GR4"}>
            <span />
            <span>placeholder &middot; </span>
          </Match> */}
          </Switch>
        }
        compact={
          !!props.message.systemMessage ||
          state.settings.getValue("appearance:compact_mode")
        }
        infoMatch={
          <Match when={props.message.systemMessage}>
            <SystemMessageIcon
              systemMessage={props.message.systemMessage!}
              createdAt={props.message.createdAt}
              isServer={!!props.message.server}
            />
          </Match>
        }
      >
        <Show when={props.message.systemMessage}>
          <SystemMessage
            systemMessage={props.message.systemMessage!}
            menuGenerator={(user) =>
              user
                ? floatingUserMenus(
                    user!,
                    // TODO: try to fetch on demand member
                    props.message.server?.getMember(user!.id),
                  )
                : {}
            }
            isServer={!!props.message.server}
          />
        </Show>
        <CompositionMediaPicker
          channel={props.message.channel}
          onMessage={(content) =>
            props.message?.channel?.sendMessage({
              content,
              replies: [{ id: props.message.id, mention: true }],
            })
          }
          onTextReplacement={(emoji) =>
            react(
              emoji.startsWith(":")
                ? emoji.slice(1, emoji.length - 1)
                : startsWithPackPUA(emoji)
                  ? emoji.slice(1)
                  : emoji,
              false,
            )
          }
        >
          {(trigProps) => {
            trigProps.ref(msgRef);
            setReactPicker(trigProps);
            return <></>;
          }}
        </CompositionMediaPicker>
        <Switch>
          <Match when={props.editing}>
            <EditMessage message={props.message} />
          </Match>
          <Match when={props.message.content && !voice() && !isOnlyGIF()}>
            <BreakText>
              <Markdown content={props.message.content!} />
              <Show when={translationOf(props.message)}>
                {(translation) => (
                  <Translation>
                    <small>
                      <Symbol size={14}>translate</Symbol>
                      <Show
                        when={translation() !== "busy"}
                        fallback={<Trans>Translating…</Trans>}
                      >
                        <Trans>Translated from {languageName()}</Trans>
                        <button
                          type="button"
                          onClick={() => hideTranslation(props.message)}
                        >
                          <Trans>Hide</Trans>
                        </button>
                      </Show>
                    </small>
                    <Show when={translated()}>
                      {(text) => <Markdown content={text()} />}
                    </Show>
                  </Translation>
                )}
              </Show>
            </BreakText>
          </Match>
        </Switch>
        <Show
          when={voice()}
          fallback={
            <For each={props.message.attachments}>
              {(attachment) => (
                <Attachment message={props.message} file={attachment} />
              )}
            </For>
          }
        >
          {(voice) => (
            <VoiceMessagePlayer
              src={props.message.attachments![0].originalUrl}
              voice={voice()}
            />
          )}
        </Show>
        <For each={props.message.embeds}>
          {(embed) => <Embed embed={embed} />}
        </For>
        <Show when={!props.isLink && thread()}>
          {(thread) => (
            <ThreadLink href={thread().path}>
              <Symbol size={18}>chat_bubble</Symbol>
              <span>{thread().name}</span>
              <Symbol size={18}>chevron_right</Symbol>
            </ThreadLink>
          )}
        </Show>
        <Reactions
          reactions={
            props.message.reactions as never as Map<string, Set<string>>
          }
          interactions={props.message.interactions}
          userId={client().user?.id}
          addReaction={react}
          removeReaction={unreact}
        />
      </MessageContainer>
    </MessageContext>
  );
}

/** Tag of a server behind the name, in one line */
const nameAndTag = cva({
  base: { display: "flex", alignItems: "center", gap: "6px", minWidth: 0 },
});

/**
 * New user indicator
 */
const NewUser = styled("div", {
  base: {
    fill: "var(--md-sys-color-primary)",
  },
});

/**
 * Avatar container
 */
const avatarContainer = cva({
  base: {
    height: "fit-content",
    borderRadius: "var(--borderRadius-circle)",
  },
});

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

const ThreadLink = styled("a", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "fit-content",
    maxWidth: "100%",
    minHeight: "36px",
    marginTop: "4px",
    paddingInline: "12px",
    fontWeight: 600,
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-secondary-container)",
    background: "var(--md-sys-color-secondary-container)",
    "& span:nth-child(2)": {
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
  },
});

const Translation = styled("div", {
  base: {
    marginTop: "4px",
    paddingInlineStart: "10px",
    borderInlineStart: "2px solid var(--md-sys-color-primary)",
    "& small": {
      display: "flex",
      alignItems: "center",
      gap: "6px",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& button": {
      cursor: "pointer",
      color: "var(--md-sys-color-primary)",
    },
  },
});
