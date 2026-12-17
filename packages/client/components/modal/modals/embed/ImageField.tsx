import { type IFormControl } from "solid-forms";
import { type Accessor, createEffect, createSignal, onCleanup } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import { useInstance } from "@murphy/instance";
import { type Client } from "@murphy/lib";
import { Column, Form2, Text } from "@murphy/ui";

export const isWebAddress = (text: string) => /^https?:\/\/\S+$/i.test(text);

type Controls = {
  file: IFormControl<File[] | string | null>;
  link: IFormControl<string>;
};

/**
 * Picture of an embed, from this device or from a link
 */
export function createImage(controls: Controls) {
  const file = () => {
    const files = controls.file.value;
    return Array.isArray(files) ? files[0] : undefined;
  };
  const link = () => controls.link.value.trim();

  const [local, setLocal] = createSignal<string>();
  createEffect(() => {
    const chosen = file();
    const url = chosen && URL.createObjectURL(chosen);
    setLocal(url);
    onCleanup(() => url && URL.revokeObjectURL(url));
  });

  return {
    controls,
    isEmpty: () => !file() && !link(),
    /** A file wins, so then it doesn't matter what the link is */
    isWrong: () => !file() && !!link() && !isWebAddress(link()),
    /** Where to show it from before it's sent */
    preview: (client: Accessor<Client>) =>
      local() ??
      (isWebAddress(link()) ? client().proxyFile(link()) : undefined),
    /** Get it ready for sending */
    async send(client: Client): Promise<{ id?: string; url?: string }> {
      const chosen = file();
      if (!chosen) return { url: link() || undefined };
      const id = await client.uploadFile("attachments", chosen);
      if (!id) throw new Error("upload failed");
      return { id };
    },
  };
}

/**
 * Choose a picture for an embed
 */
export function ImageField(props: {
  label: string;
  aspect: string;
  image: ReturnType<typeof createImage>;
}) {
  const { t } = useLingui();
  const { limits } = useInstance();

  return (
    <Column gap="sm">
      <Text class="label">{props.label}</Text>
      <Form2.FileInput
        control={props.image.controls.file}
        accept="image/*"
        imageAspect={props.aspect}
        imageRounded={false}
        imageJustify={false}
        allowRemoval
        maxSize={limits().file_upload_size_limits.attachments}
      />
      <Form2.TextField
        maxlength={512}
        inputmode="url"
        autocapitalize="none"
        control={props.image.controls.link}
        label={t`or a link to a picture`}
        placeholder="https://"
        helper={props.image.isWrong() ? t`Start it with https://` : undefined}
      />
    </Column>
  );
}
