import { Trans, useLingui } from "@lingui/solid/macro";
import { createSignal, For, Match, Show, Switch } from "solid-js";

import { Message } from "@murphy/lib";
import { useMutation } from "@tanstack/solid-query";
import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { createKeybind, KeybindAction } from "@murphy/keybinds";
import { limitsIn } from "@murphy/lib/limits";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import { Symbol, Text } from "@murphy/ui";
import { TextEditor } from "@murphy/ui/components/features/texteditor";
import { useSearchSpace } from "@murphy/ui/components/utils/autoComplete";

export function EditMessage(props: { message: Message }) {
  const state = useState();
  const client = useClient();
  const { limits } = useInstance();
  const { openModal, showError, isOpen, pop } = useModals();

  const canUpload = () =>
    !!props.message.channel?.havePermission("UploadFiles");

  const initialValue = [state.draft.editingMessageContent || ""] as const;

  /** Attachments that stay, and files that are added */
  // eslint-disable-next-line solid/reactivity -- the editor starts with what is there
  const [kept, setKept] = createSignal(props.message.attachments ?? []);
  const [added, setAdded] = createSignal<File[]>([]);
  const filesChanged = () =>
    added().length > 0 ||
    kept().length !== (props.message.attachments?.length ?? 0);

  const maxFiles = () =>
    limitsIn(limits(), props.message.channel).message_attachments;

  function addFiles(files: FileList | null) {
    const maxSize = limits().file_upload_size_limits.attachments;
    const list = [...(files ?? [])];
    if (list.some((file) => file.size > maxSize))
      showError({ type: "FileTooLarge" });
    setAdded((added) =>
      [...added, ...list.filter((file) => file.size <= maxSize)].slice(
        0,
        Math.max(0, maxFiles() - kept().length),
      ),
    );
  }

  const change = useMutation(() => ({
    mutationFn: async (content: string | undefined) => {
      let attachments: string[] | undefined;
      if (filesChanged()) {
        attachments = kept().map((file) => file.id);
        for (const file of added()) {
          const id = await client().uploadFile("attachments", file);
          if (!id) throw { type: "InternalError" };
          attachments.push(id);
        }
      }
      return props.message.edit({ content, attachments });
    },
    onSuccess() {
      state.draft.setEditingMessage(undefined);
    },
    onError: showError,
  }));

  function saveMessage() {
    if (change.isPending) return;
    const content = state.draft.editingMessageContent;

    if (content?.length || (filesChanged() && kept().length + added().length)) {
      state.draft._setNodeReplacement?.(["_focus"]); // focus message box
      if (
        (content ?? "") === (props.message.content ?? "") &&
        !filesChanged()
      ) {
        state.draft.setEditingMessage(undefined);
        return;
      }

      change.mutate(content?.length ? content : undefined);
    } else if (isOpen("delete_message")) {
      void props.message.delete();
      pop();
    } else {
      openModal({
        type: "delete_message",
        message: props.message,
      });
    }
  }

  createKeybind(KeybindAction.CHAT_CANCEL_EDITING, () => {
    state.draft.setEditingMessage(undefined);
    state.draft._setNodeReplacement?.(["_focus"]); // focus message box
  });

  const searchSpace = useSearchSpace(() => props.message, client);

  return (
    <>
      <EditorBox class={css({ flexGrow: 1 })}>
        <TextEditor
          autoFocus
          onComplete={saveMessage}
          onChange={state.draft.setEditingMessageContent}
          initialValue={initialValue}
          autoCompleteSearchSpace={searchSpace}
        />
      </EditorBox>

      <Show when={kept().length || added().length || canUpload()}>
        <Files>
          <For each={kept()}>
            {(file) => (
              <FileChip
                name={file.filename ?? ""}
                onRemove={() =>
                  setKept((files) => files.filter((entry) => entry !== file))
                }
              />
            )}
          </For>
          <For each={added()}>
            {(file) => (
              <FileChip
                name={file.name}
                isNew
                onRemove={() =>
                  setAdded((files) => files.filter((entry) => entry !== file))
                }
              />
            )}
          </For>
          <Show
            when={canUpload() && kept().length + added().length < maxFiles()}
          >
            <label>
              <Symbol size={18}>attach_file_add</Symbol>
              <Trans>Add a file</Trans>
              <input
                hidden
                multiple
                type="file"
                onChange={(event) => {
                  addFiles(event.currentTarget.files);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </Show>
        </Files>
      </Show>

      <Switch
        fallback={
          <Text size="small">
            <Trans>
              escape to{" "}
              <Action onClick={() => state.draft.setEditingMessage(undefined)}>
                cancel
              </Action>{" "}
              · enter to <Action onClick={saveMessage}>save</Action>
            </Trans>
          </Text>
        }
      >
        <Match when={change.isPending}>
          <Text size="small">
            <Trans>Saving message...</Trans>
          </Text>
        </Match>
      </Switch>
    </>
  );
}

/** File that a press takes out of the message */
function FileChip(props: {
  name: string;
  isNew?: boolean;
  onRemove: () => void;
}) {
  const { t } = useLingui();
  return (
    <button
      type="button"
      data-new={props.isNew || undefined}
      aria-label={t`Remove ${props.name}`}
      onClick={() => props.onRemove()}
    >
      <Symbol size={18}>draft</Symbol>
      <span>{props.name}</span>
      <Symbol size={18}>close</Symbol>
    </button>
  );
}

const Files = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    margin: "6px 0",

    "& button, & label": {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      maxWidth: "100%",
      minHeight: "32px",
      padding: "4px 10px",
      border: "none",
      cursor: "pointer",
      fontSize: "0.85rem",
      color: "var(--md-sys-color-on-surface)",
      borderRadius: "var(--borderRadius-sm)",
      background: "var(--md-sys-color-surface-container-highest)",
    },
    "& [data-new]": {
      color: "var(--md-sys-color-on-primary-container)",
      background: "var(--md-sys-color-primary-container)",
    },
    "& label": {
      background: "transparent",
      outline: "1px dashed var(--md-sys-color-outline)",
      outlineOffset: "-1px",
    },
    "& span:not([class*=symbol])": {
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
  },
});

const EditorBox = styled("div", {
  base: {
    background: "var(--md-sys-color-surface-container-highest)",
    color: "var(--md-sys-color-on-surface-container)",
    borderRadius: "var(--borderRadius-sm)",
    padding: "var(--gap-md)",
  },
});

const Action = styled("span", {
  base: {
    fontWeight: 600,
    cursor: "pointer",
    color: "var(--md-sys-color-primary)",
  },
});
