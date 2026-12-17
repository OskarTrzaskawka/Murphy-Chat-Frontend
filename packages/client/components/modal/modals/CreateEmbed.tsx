import { createFormControl, createFormGroup } from "solid-forms";
import { createEffect, createMemo, createSignal, onCleanup } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { TextEmbed as TextEmbedClass } from "@murphy/lib";
import {
  ColourPicker,
  Column,
  Dialog,
  DialogProps,
  Form2,
  Text,
} from "@murphy/ui";
import { TextEmbed } from "@murphy/ui/components/features/messaging/elements/TextEmbed";

import { useModals } from "..";
import { Modals } from "../types";

/**
 * Put together a message with a coloured frame, a title and a banner
 */
export function CreateEmbedModal(
  props: DialogProps & Modals & { type: "create_embed" },
) {
  const { t } = useLingui();
  const client = useClient();
  const { limits } = useInstance();
  const { showError } = useModals();

  const group = createFormGroup({
    title: createFormControl(""),
    url: createFormControl(""),
    description: createFormControl(""),
    banner: createFormControl<File[] | string | null>(null),
  });
  const [colour, setColour] = createSignal<string | null>("#ff6b5e");

  const text = (name: "title" | "url" | "description") =>
    group.controls[name].value.trim() || undefined;
  const banner = () => {
    const files = group.controls.banner.value;
    return Array.isArray(files) ? files[0] : undefined;
  };

  // a link needs something to click on, and has to be a web address
  const badLink = () => {
    const url = text("url");
    return !!url && (!text("title") || !/^https?:\/\/\S+$/i.test(url));
  };
  const isEmpty = () => !text("title") && !text("description") && !banner();

  const preview = createMemo(
    () =>
      new TextEmbedClass(client(), {
        title: text("title") ?? (isEmpty() ? t`Title` : undefined),
        url: badLink() ? undefined : text("url"),
        description:
          text("description") ??
          (isEmpty() ? t`This is what your embed will look like.` : undefined),
        colour: colour() ?? undefined,
      }),
  );

  const [bannerURL, setBannerURL] = createSignal<string>();
  createEffect(() => {
    const file = banner();
    const url = file && URL.createObjectURL(file);
    setBannerURL(url);
    onCleanup(() => url && URL.revokeObjectURL(url));
  });

  async function onSubmit() {
    if (isEmpty() || badLink()) return;

    try {
      const file = banner();
      const media = file && (await client().uploadFile("attachments", file));
      if (file && !media) throw new Error(t`The banner could not be uploaded.`);

      await props.channel.sendMessage({
        embeds: [
          {
            title: text("title"),
            url: text("url"),
            description: text("description"),
            colour: colour() ?? undefined,
            media,
          },
        ],
      });
      props.onClose();
    } catch (error) {
      showError(error);
    }
  }

  const submit = Form2.useSubmitHandler(group, onSubmit);

  return (
    <Dialog
      minWidth={480}
      fullscreen="phone"
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Create an embed</Trans>}
      actions={[
        { text: <Trans>Close</Trans> },
        {
          text: <Trans>Send</Trans>,
          onClick: () => {
            void submit(new Event("submit"));
            return false;
          },
          isDisabled:
            group.isPending || !group.isValid || isEmpty() || badLink(),
        },
      ]}
      isDisabled={group.isPending}
    >
      <form onSubmit={submit}>
        <Column gap="lg">
          <Preview>
            <TextEmbed embed={preview()} banner={bannerURL()} />
          </Preview>
          <Form2.TextField
            maxlength={100}
            counter
            name="title"
            control={group.controls.title}
            label={t`Title`}
          />
          <Form2.TextField
            autosize
            min-rows={3}
            max-rows={10}
            maxlength={2000}
            counter
            name="description"
            control={group.controls.description}
            label={t`Description`}
          />
          <Form2.TextField
            maxlength={256}
            name="url"
            inputmode="url"
            autocapitalize="none"
            control={group.controls.url}
            label={t`Link in the title (optional)`}
            placeholder="https://"
            helper={
              badLink()
                ? t`Add a title and a full address with https://`
                : undefined
            }
          />
          <ColourPicker
            label={<Trans>Colour</Trans>}
            colour={colour()}
            onChange={setColour}
          />
          <Column gap="sm">
            <Text class="label">
              <Trans>Banner</Trans>
            </Text>
            <Form2.FileInput
              control={group.controls.banner}
              accept="image/*"
              imageAspect="5/2"
              imageRounded={false}
              imageJustify={false}
              allowRemoval
              maxSize={limits().file_upload_size_limits.attachments}
            />
          </Column>
        </Column>
      </form>
    </Dialog>
  );
}

const Preview = styled("div", {
  base: {
    padding: "14px",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container-lowest)",
  },
});
