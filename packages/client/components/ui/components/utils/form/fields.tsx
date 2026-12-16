import { type IFormControl } from "solid-forms";
import { ComponentProps, For, ParentProps, Show, splitProps } from "solid-js";
import { styled } from "styled-system/jsx";
import { Button, Checkbox, Radio2, Slider2, TextField } from "../../design";
import { TextEditor } from "../../features/texteditor/TextEditor";
import { Row } from "../../layout";

/**
 * Form wrapper for TextField
 */
export const FormTextField = (
  props: {
    control: IFormControl<string>;
  } & ComponentProps<typeof TextField>,
) => {
  const [local, remote] = splitProps(props, ["control"]);

  return (
    <>
      <TextField
        {...remote}
        value={local.control.value}
        oninput={(e) => {
          if (!e.currentTarget.checkValidity()) {
            // Rely on the dom and mdui to handle errors with text fields
            local.control.setErrors({ invalid: true });
          } else {
            local.control.setErrors(null);
          }
          local.control.setValue(e.currentTarget.value);
          local.control.markDirty(true);
        }}
        required={local.control.isRequired}
        disabled={local.control.isDisabled}
      />
    </>
  );
};

/**
 * Form wrapper for TextEditor
 *
 * You must manage the lifecycle of the `initialValue`
 */
export const FormTextEditor = (
  props: {
    control: IFormControl<string>;
  } & Omit<ComponentProps<typeof TextEditor>, "onChange">,
) => {
  const [local, remote] = splitProps(props, ["control"]);

  return (
    <EditorBox>
      <TextEditor
        {...remote}
        onChange={(value) => {
          local.control.setValue(value);
          local.control.markDirty(value !== remote.initialValue?.[0]);
        }}
        // todo: required={local.control.isRequired}
        // todo: disabled={local.control.isDisabled}
      />

      <Show when={local.control.isTouched && !local.control.isValid}>
        <For each={Object.keys(local.control.errors!)}>
          {(errorMsg: string) => <small>{errorMsg}</small>}
        </For>
      </Show>
    </EditorBox>
  );
};

const EditorBox = styled("div", {
  base: {
    background: "var(--md-sys-color-surface-container-highest)",
    color: "var(--md-sys-color-on-surface-container)",
    borderRadius: "var(--borderRadius-sm)",
    padding: "var(--gap-md)",
  },
});

/**
 * Form wrapper for Checkbox
 */
export const FormCheckbox = (
  props: {
    control: IFormControl<boolean>;
  } & ComponentProps<typeof Checkbox>,
) => {
  const [local, remote] = splitProps(props, ["control"]);

  return (
    <>
      <Checkbox
        {...remote}
        checked={local.control.value}
        onChange={(event) => {
          local.control.setValue(event.currentTarget.checked);
          local.control.markDirty(true);
        }}
        required={local.control.isRequired}
        disabled={local.control.isDisabled}
      />

      <Show when={local.control.isTouched && !local.control.isValid}>
        <For each={Object.keys(local.control.errors!)}>
          {(errorMsg: string) => <small>{errorMsg}</small>}
        </For>
      </Show>
    </>
  );
};

/**
 * Form wrapper for Radio2
 */
export const FormRadio = (
  props: {
    control: IFormControl<string>;
  } & ComponentProps<typeof Radio2>,
) => {
  const [local, remote] = splitProps(props, ["control"]);

  return (
    <>
      <Radio2
        {...remote}
        value={local.control.value}
        onChange={(event) => {
          local.control.setValue(event.currentTarget.value);
          local.control.markDirty(true);
        }}
        required={local.control.isRequired}
        disabled={local.control.isDisabled}
      />

      <Show when={local.control.isTouched && !local.control.isValid}>
        <For each={Object.keys(local.control.errors!)}>
          {(errorMsg: string) => <small>{errorMsg}</small>}
        </For>
      </Show>
    </>
  );
};

/**
 * Form element wrapper for button groups
 */
export const FormButtonGroup = (props: {
  control: IFormControl<string>;
  buttonDefinitions: (Omit<
    ParentProps<ComponentProps<typeof Button>>,
    "group" | "groupActive" | "onPress"
  > & { value: string })[];
}) => {
  return (
    <>
      <Row gap="xs" justify="stretch">
        <For each={props.buttonDefinitions}>
          {(buttonDef, index) => (
            <Button
              group={
                index() === 0
                  ? "connected-start"
                  : index() === props.buttonDefinitions.length - 1
                    ? "connected-end"
                    : "connected"
              }
              groupActive={props.control.value === buttonDef.value}
              onPress={() => {
                props.control.setValue(buttonDef.value);
                props.control.markDirty(true);
              }}
              {...buttonDef}
            />
          )}
        </For>
      </Row>
      <Show when={props.control.isTouched && !props.control.isValid}>
        <For each={Object.keys(props.control.errors!)}>
          {(errorMsg: string) => <small>{errorMsg}</small>}
        </For>
      </Show>
    </>
  );
};

/**
 * Form slider
 */
export const FormSlider = (
  props: {
    control: IFormControl<number>;
  } & Omit<ComponentProps<typeof Slider2>, "value">,
) => {
  const [local, remote] = splitProps(props, ["control"]);

  return (
    <Slider2
      {...remote}
      value={local.control.value}
      onInput={(event) => {
        local.control.setValue(event.currentTarget.value);
        local.control.markDirty(true);
      }}
    />
  );
};
