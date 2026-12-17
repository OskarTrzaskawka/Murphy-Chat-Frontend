import { createFormControl, createFormGroup } from "solid-forms";
import { createMemo, createSignal } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { TextEmbed as TextEmbedClass } from "@murphy/lib";
import { ColourPicker, Column, Dialog, DialogProps, Form2 } from "@murphy/ui";
import { TextEmbed } from "@murphy/ui/components/features/messaging/elements/TextEmbed";

import { useModals } from "..";
import { Modals } from "../types";

import { createImage, ImageField, isWebAddress } from "./embed/ImageField";

/**
 * Put together a message with a coloured frame, a title and pictures
 */
export function CreateEmbedModal(
  props: DialogProps & Modals & { type: "create_embed" },
) {
  const { t } = useLingui();
  const client = useClient();
  const { showError } = useModals();

  const group = createFormGroup({
    title: createFormControl(""),
    url: createFormControl(""),
    description: createFormControl(""),
    footer: createFormControl(""),
    banner: createFormControl<File[] | string | null>(null),
    bannerLink: createFormControl(""),
    thumbnail: createFormControl<File[] | string | null>(null),
    thumbnailLink: createFormControl(""),
  });
  const [colour, setColour] = createSignal<string | null>("#ff6b5e");

  const banner = createImage({
    file: group.controls.banner,
    link: group.controls.bannerLink,
  });
  const thumbnail = createImage({
    file: group.controls.thumbnail,
    link: group.controls.thumbnailLink,
  });

  const text = (name: "title" | "url" | "description" | "footer") =>
    group.controls[name].value.trim() || undefined;

  // a link needs something to click on, and has to be a web address
  const badLink = () => {
    const url = text("url");
    return !!url && (!text("title") || !isWebAddress(url));
  };
  const isEmpty = () =>
    !text("title") &&
    !text("description") &&
    !text("footer") &&
    banner.isEmpty() &&
    thumbnail.isEmpty();
  const canSend = () =>
    !group.isPending &&
    group.isValid &&
    !isEmpty() &&
    !badLink() &&
    !banner.isWrong() &&
    !thumbnail.isWrong();

  const preview = createMemo(
    () =>
      new TextEmbedClass(client(), {
        title: text("title") ?? (isEmpty() ? t`Title` : undefined),
        url: badLink() ? undefined : text("url"),
        description:
          text("description") ??
          (isEmpty() ? t`This is what your embed will look like.` : undefined),
        footer: text("footer"),
        colour: colour() ?? undefined,
      }),
  );

  async function onSubmit() {
    if (!canSend()) return;

    try {
      const [large, small] = await Promise.all([
        banner.send(client()),
        thumbnail.send(client()),
      ]).catch(() => {
        throw new Error(t`The picture could not be uploaded.`);
      });

      await props.channel.sendMessage({
        embeds: [
          {
            title: text("title"),
            url: text("url"),
            description: text("description"),
            footer: text("footer"),
            colour: colour() ?? undefined,
            media: large.id,
            image_url: large.url,
            thumbnail: small.id,
            thumbnail_url: small.url,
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
          isDisabled: !canSend(),
        },
      ]}
      isDisabled={group.isPending}
    >
      <form onSubmit={submit}>
        <Column gap="lg">
          <Preview>
            <TextEmbed
              embed={preview()}
              banner={banner.preview(client)}
              thumbnail={thumbnail.preview(client)}
            />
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
            name="footer"
            control={group.controls.footer}
            label={t`Footer (optional)`}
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
          <ImageField label={t`Large picture`} aspect="5/2" image={banner} />
          <ImageField label={t`Small picture`} aspect="1/1" image={thumbnail} />
        </Column>
      </form>
    </Dialog>
  );
}

const Preview = styled("div", {
  base: {
    position: "sticky",
    top: 0,
    zIndex: 1,
    maxHeight: "260px",
    overflowY: "auto",
    padding: "14px",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container-lowest)",
  },
});
