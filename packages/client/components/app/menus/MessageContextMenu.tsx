import { Trans } from "@lingui/solid/macro";
import { BRAND } from "@murphy/common/lib/brand";
import { Accessor, For, Match, Show, Switch } from "solid-js";

import {
  File,
  ImageEmbed,
  Message,
  VideoEmbed,
  WebsiteEmbed,
} from "@murphy/lib";

import { voiceMessageIn } from "@murphy/lib/voiceMessage";
import { CustomEmoji, UnicodeEmoji } from "@murphy/markdown/emoji";
import { isCustomEmoji, Symbol } from "@murphy/ui";
import { MediaPickerProps } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";

import {
  ContextMenu,
  ContextMenuButton,
  ContextMenuDivider,
  ContextMenuSubMenu,
} from "./ContextMenu";
import { useMessageActions } from "./messageActions";
import { GifboxContextMenuItems } from "./shared/GifboxContextMenu";

import { startSelecting } from "../interface/channels/text/selection";

// TODO: This context menu should really be split out into two, a message and a file menu.

/**
 * Context menu for messages
 */
export function MessageContextMenu(props: {
  message?: Message;
  reactPicker?: Accessor<MediaPickerProps | undefined>;
  file?: File | ImageEmbed | VideoEmbed | WebsiteEmbed;
  gif?: WebsiteEmbed;
  link?: string;
}) {
  const {
    state,
    reply,
    canTranslate,
    translateText,
    canStartThread,
    startThread,
    markAsUnread,
    copyText,
    report,
    deleteMessage,
    pinMessage,
    openAdminPanel,
    copyMessageLink,
    copyId,
    openFile,
    copyFileLink,
    copyFile,
    gifboxId,
    copyLink,
  } = useMessageActions(props);

  /** Pictures can be kept like GIFs, what gets sent again is their address */
  const picture = () => {
    const { file, gif } = props;
    if (gif) return;
    if (file instanceof File && file.metadata.type === "Image") {
      const url = file.originalUrl;
      return { url, name: file.filename || url, preview: url, image: true };
    }
    if (file instanceof ImageEmbed)
      return {
        url: file.url,
        name: file.url,
        preview: file.proxiedURL ?? file.url,
        image: true,
      };
  };

  return (
    <ContextMenu>
      <Show when={props.file}>
        <Show when={props.gif}>
          {(favourite) => (
            <>
              <ContextMenuButton
                icon={
                  <Symbol
                    size={16}
                    fill={!state.favourites.hasGif(favourite())}
                  >
                    star
                  </Symbol>
                }
                onClick={() => state.favourites.toggleGif(favourite())}
              >
                <Show
                  when={state.favourites.hasGif(favourite())}
                  fallback={<Trans>Favourite GIF</Trans>}
                >
                  <Trans>Unfavourite GIF</Trans>
                </Show>
              </ContextMenuButton>
              <ContextMenuDivider />
            </>
          )}
        </Show>
        <Show when={picture()}>
          {(media) => (
            <>
              <ContextMenuButton
                icon={
                  <Symbol
                    size={16}
                    fill={!state.favourites.hasMedia(media().url)}
                  >
                    star
                  </Symbol>
                }
                onClick={() => state.favourites.toggleMedia(media())}
              >
                <Show
                  when={state.favourites.hasMedia(media().url)}
                  fallback={<Trans>Add to favourites</Trans>}
                >
                  <Trans>Remove from favourites</Trans>
                </Show>
              </ContextMenuButton>
              <ContextMenuDivider />
            </>
          )}
        </Show>
        {/* Gifbox GIFs get "Open in Gifbox" and "Copy link to GIF" instead */}
        <Show when={!gifboxId()}>
          <ContextMenuButton
            icon={<Symbol size={16}>open_in_new</Symbol>}
            onClick={openFile}
          >
            <Trans>Open file</Trans>
          </ContextMenuButton>
          <ContextMenuButton
            icon={<Symbol size={16}>link</Symbol>}
            onClick={copyFileLink}
          >
            <Trans>Copy link to file</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={props.file instanceof File}>
          <a
            target="_blank"
            download={(props.file as File)?.filename}
            href={(props.file as File)?.originalUrl}
          >
            <ContextMenuButton icon={<Symbol size={16}>download</Symbol>}>
              <Trans>Save file</Trans>
            </ContextMenuButton>
          </a>
          <ContextMenuButton
            icon={<Symbol size={16}>content_copy</Symbol>}
            onClick={() => copyFile((props.file as File)!.originalUrl)}
          >
            <Trans>Copy file</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={gifboxId()}>
          {(id) => <GifboxContextMenuItems id={id()} />}
        </Show>

        <Show when={props.link || props.message}>
          <ContextMenuDivider />
        </Show>
      </Show>
      <Show when={props.link}>
        <ContextMenuButton
          icon={<Symbol size={16}>link</Symbol>}
          onClick={copyLink}
        >
          <Trans>Copy link</Trans>
        </ContextMenuButton>

        <ContextMenuDivider />
      </Show>
      <Show when={props.message}>
        <Show when={props.message!.channel?.havePermission("SendMessage")}>
          <ContextMenuButton
            icon={<Symbol size={16}>reply</Symbol>}
            onClick={reply}
          >
            <Trans>Reply</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canTranslate()}>
          <ContextMenuButton
            icon={<Symbol size={16}>translate</Symbol>}
            onClick={translateText}
          >
            <Trans>Translate</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canStartThread()}>
          <ContextMenuButton
            icon={<Symbol size={16}>chat_bubble</Symbol>}
            onClick={startThread}
          >
            <Trans>Start a thread</Trans>
          </ContextMenuButton>
        </Show>
        <ContextMenuButton
          icon={<Symbol size={16}>mark_chat_unread</Symbol>}
          onClick={markAsUnread}
        >
          <Trans>Mark as unread</Trans>
        </ContextMenuButton>
        <Show
          when={voiceMessageIn(props.message!)}
          fallback={
            <ContextMenuButton
              icon={<Symbol size={16}>content_copy</Symbol>}
              onClick={copyText}
            >
              <Trans>Copy text</Trans>
            </ContextMenuButton>
          }
        >
          <a
            target="_blank"
            download={props.message!.attachments![0].filename}
            href={props.message!.attachments![0].originalUrl}
          >
            <ContextMenuButton icon={<Symbol size={16}>download</Symbol>}>
              <Trans>Save file</Trans>
            </ContextMenuButton>
          </a>
        </Show>

        <ContextMenuDivider />

        <Show
          when={
            props.reactPicker && props.message?.channel?.havePermission("React")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>mood</Symbol>}
            onClick={(e) => props.reactPicker!()?.onClickEmoji(e)}
          >
            <Trans>React</Trans>
          </ContextMenuButton>
        </Show>

        <Show
          when={
            props.message!.author?.self &&
            !voiceMessageIn(props.message!) &&
            props.message!.channel?.havePermission("SendMessage")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>edit</Symbol>}
            onClick={() => state.draft.setEditingMessage(props.message!)}
          >
            <Trans>Edit message</Trans>
          </ContextMenuButton>
        </Show>
        <Show
          when={
            props.message!.channel?.type === "DirectMessage" ||
            props.message!.channel?.havePermission("ManageMessages")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>pin_invoke</Symbol>}
            onClick={pinMessage}
          >
            <Switch fallback={<Trans>Pin message</Trans>}>
              <Match when={props.message!.pinned}>
                <Trans>Unpin message</Trans>
              </Match>
            </Switch>
          </ContextMenuButton>
        </Show>
        <Show
          when={
            props.message!.reactions.size &&
            props.message!.channel?.havePermission("ManageMessages")
          }
        >
          <ContextMenuSubMenu
            icon={<Symbol size={16}>delete_sweep</Symbol>}
            onClick={() => props.message!.clearReactions()}
            destructive
            buttonContent={<Trans>Remove reaction</Trans>}
          >
            <For each={[...props.message!.reactions.keys()]}>
              {(key) => (
                <ContextMenuButton
                  onClick={() => props.message!.unreact(key, true)}
                >
                  <Switch fallback={<UnicodeEmoji emoji={key} />}>
                    <Match when={isCustomEmoji(key)}>
                      <CustomEmoji id={key} />
                    </Match>
                  </Switch>
                </ContextMenuButton>
              )}
            </For>
          </ContextMenuSubMenu>
        </Show>
        <Show
          when={
            props.message!.reactions.size &&
            props.message!.channel?.havePermission("ManageMessages")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>sentiment_content</Symbol>}
            onClick={() => props.message!.clearReactions()}
            destructive
          >
            <Trans>Remove all reactions</Trans>
          </ContextMenuButton>
        </Show>
        <Show
          when={
            props.message!.author?.self ||
            props.message!.channel?.havePermission("ManageMessages")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>delete</Symbol>}
            onClick={deleteMessage}
            destructive
          >
            <Trans>Delete message</Trans>
          </ContextMenuButton>
        </Show>
        <Show
          when={
            props.message!.server &&
            props.message!.channel?.havePermission("ManageMessages")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>checklist</Symbol>}
            onClick={() => startSelecting(props.message!)}
            destructive
          >
            <Trans>Delete more messages</Trans>
          </ContextMenuButton>
        </Show>
        <Show
          when={!props.message!.author?.self && !props.message!.systemMessage}
        >
          <ContextMenuButton
            icon={<Symbol size={16}>report</Symbol>}
            onClick={report}
            destructive
          >
            <Trans>Report message</Trans>
          </ContextMenuButton>
        </Show>
        <ContextMenuDivider />
        <Show
          when={
            BRAND.adminPanelUrl &&
            state.settings.getValue("advanced:admin_panel")
          }
        >
          <ContextMenuButton
            icon={<Symbol size={16}>shield</Symbol>}
            onClick={openAdminPanel}
          >
            <Trans>Admin Panel</Trans>
          </ContextMenuButton>
        </Show>
        <ContextMenuButton
          icon={<Symbol size={16}>share</Symbol>}
          onClick={copyMessageLink}
        >
          <Trans>Copy message link</Trans>
        </ContextMenuButton>
        <Show when={state.settings.getValue("advanced:copy_id")}>
          <ContextMenuButton
            icon={<Symbol size={16}>badge</Symbol>}
            onClick={copyId}
          >
            <Trans>Copy message ID</Trans>
          </ContextMenuButton>
        </Show>
      </Show>
    </ContextMenu>
  );
}
