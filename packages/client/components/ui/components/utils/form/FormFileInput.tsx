import { Trans, useLingui } from "@lingui/solid/macro";
import { useError } from "@murphy/i18n";
import { type IFormControl } from "solid-forms";
import { ComponentProps, For, Show, splitProps } from "solid-js";
import { css } from "styled-system/css";
import { Text, typography } from "../../design";
import { Column } from "../../layout";
import { FileInput, humanFileSize } from "../files";

/**
 * Form wrapper for, single file, FileInput
 */
export const FormFileInput = (
  props: {
    label?: string;
    control: IFormControl<File[] | string | null>;
    maxSize?: number;
    hideErrors?: boolean;
  } & Pick<
    ComponentProps<typeof FileInput>,
    | "accept"
    | "imageAspect"
    | "imageRounded"
    | "imageJustify"
    | "allowRemoval"
    | "process"
  >,
) => {
  const [local, remote] = splitProps(props, [
    "label",
    "control",
    "maxSize",
    "hideErrors",
  ]);

  const err = useError();
  const { t } = useLingui();

  return (
    <>
      <Show when={local.label}>
        <Text class="label">{local.label}</Text>
      </Show>
      <FileInput
        {...remote}
        file={local.control.value}
        maxSize={local.maxSize}
        onFiles={(files) => {
          if (
            files &&
            files.length > 0 &&
            local.maxSize &&
            files[0].size > local.maxSize
          ) {
            local.control.setErrors({
              error: new Error(
                t`File must be smaller than ${humanFileSize(local.maxSize)}`,
              ),
            });
            local.control.markTouched(true);
            return;
          }

          local.control.setErrors(null);
          local.control.setValue(files);
          local.control.markDirty(true);
        }}
        required={local.control.isRequired}
        disabled={local.control.isDisabled}
      />
      <Show when={local.maxSize}>
        <span class={typography({ class: "label", size: "small" })}>
          <Trans>(max. {humanFileSize(local.maxSize!)})</Trans>
        </span>
      </Show>
      <Show
        when={
          !local.hideErrors && local.control.isTouched && !local.control.isValid
        }
      >
        <Column gap="sm">
          <For each={Object.keys(local.control.errors!)}>
            {(errorMsg: string) => (
              <span
                class={css(typography.raw({ class: "label", size: "small" }), {
                  color: "var(--md-sys-color-error)",
                })}
              >
                {err(local.control.errors![errorMsg])}
              </span>
            )}
          </For>
        </Column>
      </Show>
    </>
  );
};
