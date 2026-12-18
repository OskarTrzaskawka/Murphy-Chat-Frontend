import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import type { Server } from "@murphy/lib";
import { addSound, removeSound } from "@murphy/lib/planned";
import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { Button, IconButton, Symbol, TextField } from "@murphy/ui";

import { Section } from "../../_layout/Section";

/** Same as on the server */
const MAX_SOUNDS = 48;
const MAX_SIZE = 1_000_000;

/**
 * Short sounds that members can play in calls
 */
export function SoundsPage(props: { server: Server }) {
  const { t } = useLingui();
  const client = useClient();
  const instance = useInstance();
  const { showError } = useModals();
  const [file, setFile] = createSignal<File>();
  const [name, setName] = createSignal("");
  const [emoji, setEmoji] = createSignal("");
  const [busy, setBusy] = createSignal(false);

  let input!: HTMLInputElement;
  let preview: HTMLAudioElement | undefined;

  function play(source: string) {
    preview?.pause();
    preview = new Audio(source);
    preview.play().catch(showError);
  }

  function choose(chosen?: File) {
    if (!chosen) return;
    if (chosen.size > MAX_SIZE)
      return showError(new Error(t`A sound can have at most 1 MB.`));
    setFile(chosen);
    if (!name()) setName(chosen.name.replace(/\.[^.]+$/, "").slice(0, 32));
  }

  async function add() {
    setBusy(true);
    try {
      await addSound(client(), props.server, {
        name: name().trim(),
        emoji: emoji().trim(),
        file: await client().uploadFile(
          "attachments",
          file()!,
          instance.mediaUrl,
        ),
      });
      setFile();
      setName("");
      setEmoji("");
      input.value = "";
    } catch (error) {
      showError(error);
    }
    setBusy(false);
  }

  return (
    <>
      <Section
        title={<Trans>New sound</Trans>}
        description={
          <Trans>
            Everybody in a call can play these. MP3, OGG or WAV up to 1 MB, the
            first 10 seconds are played.
          </Trans>
        }
      >
        <Fields>
          <input
            ref={input}
            type="file"
            accept="audio/*"
            hidden
            onChange={(event) => choose(event.currentTarget.files?.[0])}
          />
          <Button variant="tonal" onPress={() => input.click()}>
            <Symbol>upload_file</Symbol>
            {file()?.name ?? t`Choose a file`}
          </Button>
          <TextField
            maxlength={32}
            counter
            label={t`Name`}
            value={name()}
            onInput={(event) => setName(event.currentTarget.value)}
          />
          <TextField
            maxlength={64}
            label={t`Emoji (optional)`}
            value={emoji()}
            onInput={(event) => setEmoji(event.currentTarget.value)}
          />
          <Button
            isDisabled={
              busy() ||
              !file() ||
              !name().trim() ||
              props.server.sounds.length >= MAX_SOUNDS
            }
            onPress={() => void add()}
          >
            <Trans>Add</Trans>
          </Button>
        </Fields>
      </Section>
      <Show when={props.server.sounds.length}>
        <Section title={<Trans>Sounds</Trans>}>
          <For each={props.server.sounds}>
            {(sound) => (
              <Sound>
                <IconButton
                  aria-label={t`Play`}
                  onPress={() =>
                    play(
                      `${instance.mediaUrl}/attachments/${sound.file}/original`,
                    )
                  }
                >
                  <Symbol fill>play_arrow</Symbol>
                </IconButton>
                <span>
                  <TextWithEmoji content={`${sound.emoji} ${sound.name}`} />
                </span>
                <IconButton
                  aria-label={t`Delete`}
                  onPress={() =>
                    void removeSound(client(), props.server, sound.id).catch(
                      showError,
                    )
                  }
                >
                  <Symbol>delete</Symbol>
                </IconButton>
              </Sound>
            )}
          </For>
        </Section>
      </Show>
    </>
  );
}

const Sound = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minHeight: "52px",
    "& > span": { flexGrow: 1, minWidth: 0, overflowWrap: "anywhere" },
  },
});

const Fields = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "16px",
  },
});
