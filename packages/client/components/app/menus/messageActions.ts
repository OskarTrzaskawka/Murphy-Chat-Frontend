import { useLingui } from "@lingui/solid/macro";
import { useClient, useUser } from "@murphy/client";
import { openInAdminPanel } from "@murphy/common/lib/brand";
import { gifboxIdFromUrl } from "@murphy/common/lib/gifbox";
import { useInstance } from "@murphy/instance";
import {
  File,
  ImageEmbed,
  Message,
  VideoEmbed,
  WebsiteEmbed,
} from "@murphy/lib";
import { voiceMessageIn } from "@murphy/lib/voiceMessage";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import { useSnackbar } from "@murphy/ui";
import { MediaPickerProps } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";
import { Accessor } from "solid-js";
import {
  translate,
  translationOf,
} from "../interface/channels/text/translation";

/**
 * What can be done with a message
 */
export function useMessageActions(props: {
  message?: Message;
  reactPicker?: Accessor<MediaPickerProps | undefined>;
  file?: File | ImageEmbed | VideoEmbed | WebsiteEmbed;
  gif?: WebsiteEmbed;
  link?: string;
}) {
  const user = useUser();
  const state = useState();
  const instance = useInstance();
  const client = useClient();
  const snackbar = useSnackbar();
  const { t, i18n } = useLingui();
  const { openModal, showError } = useModals();

  /**
   * Reply to this message
   */
  function reply() {
    state.draft.addReply(props.message!, user()!.id);
  }

  /** Whether there is text that could be in another language */
  const canTranslate = () =>
    !!(instance.config.features as { translate?: boolean }).translate &&
    !!props.message!.content &&
    !props.message!.author?.self &&
    !voiceMessageIn(props.message!) &&
    !translationOf(props.message!);

  function translateText() {
    translate(client(), props.message!, i18n().locale.split(/[-_]/)[0]).catch(
      showError,
    );
  }

  /** Threads only exist in servers, and not inside of other threads */
  function canStartThread() {
    const { channel, systemMessage, id } = props.message!;
    return (
      !systemMessage &&
      !!channel?.server &&
      !channel.thread &&
      channel.havePermission("SendMessage") &&
      !channel.server.threads.some(({ thread }) => thread!.message === id)
    );
  }

  /**
   * Start a thread about this message
   */
  function startThread() {
    openModal({
      type: "start_thread",
      channel: props.message!.channel!,
      message: props.message!,
    });
  }

  /**
   * Mark message as unread
   */
  function markAsUnread() {
    props.message!.ack(true, false, true);
  }

  /**
   * Copy message contents to clipboard
   */
  function copyText() {
    navigator.clipboard.writeText(props.message!.content);
  }

  /**
   * Report the message
   */
  function report() {
    openModal({
      type: "report_content",
      target: props.message!,
      client: client(),
    });
  }

  /**
   * Delete the message
   */
  function deleteMessage(ev: MouseEvent) {
    if (ev.shiftKey) {
      props.message!.delete();
    } else {
      openModal({
        type: "delete_message",
        message: props.message!,
      });
    }
  }

  /**
   * Pin/unpin the message
   */
  function pinMessage(ev: MouseEvent) {
    if (ev.shiftKey) {
      if (props.message!.pinned) {
        props.message!.unpin().catch(showError);
      } else {
        props.message!.pin().catch(showError);
      }
    } else {
      openModal({
        type: "pin_message",
        message: props.message!,
      });
    }
  }

  /**
   * Open message in the admin panel
   */
  function openAdminPanel() {
    openInAdminPanel("message", props.message!.id);
  }

  /**
   * Copy message link to clipboard
   */
  function copyMessageLink() {
    navigator.clipboard.writeText(
      instance.href(
        `${
          props.message!.server ? `/server/${props.message!.server?.id}` : ""
        }/channel/${props.message!.channelId}/${props.message!.id}`,
      ),
    );
  }

  /**
   * Copy message id to clipboard
   */
  function copyId() {
    navigator.clipboard.writeText(props.message!.id);
  }

  /**
   * Opens the file preview in a new tab
   */
  function openFile() {
    window.open(getFileUrl(), "_blank");
  }

  /**
   * Copies the link to the original url of the file
   */
  function copyFileLink() {
    navigator.clipboard.writeText(getFileUrl());
  }

  /**
   * Write a blob to the navigator clipboard
   * @param [type] - The blob's MIME type, optional
   */
  async function writeBlobToClipboard(blob: Blob | null, type?: string) {
    if (!blob) throw new Error("Can't write nothing to the clipboard");

    await navigator.clipboard.write([
      new ClipboardItem({
        // Workaround for the clipboard API being extremely picky
        // https://developer.chrome.com/blog/web-custom-formats-for-the-async-clipboard-api
        [type ?? blob.type]: blob,
      }),
    ]);

    snackbar.show({ message: t`Copied file to clipboard` });
  }

  /**
   * Download the file from `url` and insert it to the user's clipboard
   */
  async function copyFile(url: string) {
    try {
      const res = await fetch(url);
      if (!res.ok)
        throw new Error(`Failed to download file: ${res.statusText}.`);

      const blob = await res.blob();
      if (ClipboardItem.supports(blob.type)) {
        await writeBlobToClipboard(blob);
      } else {
        if (blob.type.startsWith("image/")) {
          // Naively convert to PNG
          const c = document.createElement("canvas"),
            ctx = c.getContext("2d"),
            img = new Image();

          img.onload = () => {
            c.width = img.width;
            c.height = img.height;
            ctx!.drawImage(img, 0, 0);
            URL.revokeObjectURL(img.src);
            c.toBlob(async (b) => {
              try {
                await writeBlobToClipboard(b, "image/png");
              } catch (error) {
                showError(error);
              }
            }, "image/png");
          };

          img.onerror = showError;
          img.src = URL.createObjectURL(blob);
        } else {
          // Workaround for copying unsupported formats to the clipboard
          // See: https://developer.chrome.com/blog/web-custom-formats-for-the-async-clipboard-api
          await writeBlobToClipboard(blob, `web ${blob.type}`);
        }
      }
    } catch (error) {
      showError(error);
    }
  }

  /**
   * Get the preview URL of a file or embed.
   */
  function getFileUrl(): string {
    let url: string = "";

    if (props.file instanceof File) {
      url = props.file.previewUrl;
    } else if (
      props.file instanceof ImageEmbed ||
      props.file instanceof VideoEmbed ||
      (props.file instanceof WebsiteEmbed &&
        props.file.specialContent?.type === "GIF")
    ) {
      url = props.file.url!;
    }

    return url;
  }

  /**
   * Gifbox GIF ID of the file, if it is a Gifbox embed
   */
  function gifboxId() {
    if (props.file instanceof WebsiteEmbed) {
      return (
        gifboxIdFromUrl(props.file.originalUrl) ??
        gifboxIdFromUrl(props.file.url)
      );
    }

    if (props.file instanceof ImageEmbed || props.file instanceof VideoEmbed) {
      return gifboxIdFromUrl(props.file.url);
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(props.link ?? "");
  }

  return {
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
  };
}
