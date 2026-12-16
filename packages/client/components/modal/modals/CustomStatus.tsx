import { createFormControl, createFormGroup } from "solid-forms";

import { Trans, useLingui } from "@lingui/solid/macro";

import { TextWithEmoji } from "@murphy/markdown";
import { Button, Column, Dialog, DialogProps, Form2 } from "@murphy/ui";
import { For } from "solid-js";
import { styled } from "styled-system/jsx";

import { useModals } from "..";
import { Modals } from "../types";

/**
 * Modal for editing user's custom status
 */
export function CustomStatusModal(
  props: DialogProps & Modals & { type: "custom_status" },
) {
  const { t } = useLingui();
  const { showError } = useModals();

  /* eslint-disable solid/reactivity */
  const group = createFormGroup({
    text: createFormControl(props.client.user?.status?.text ?? ""),
  });
  /* eslint-enable solid/reactivity */

  async function onSubmit() {
    try {
      const text = group.controls.text.value;
      await props.client.user!.edit({
        status: {
          ...props.client.user?.status,
          text: text.trim().length > 0 ? text : undefined,
        },
      });
      props.onClose();
    } catch (error) {
      showError(error);
    }
  }

  const submit = Form2.useSubmitHandler(group, onSubmit);

  const ideas = () => [
    t`🎮 Playing`,
    t`🎧 Listening to music`,
    t`📚 Studying`,
    t`💼 At work`,
    t`🍕 Eating`,
    t`🌙 Back tomorrow`,
  ];

  return (
    <Dialog
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Set your status</Trans>}
      actions={[
        { text: <Trans>Close</Trans> },
        {
          text: <Trans>Save</Trans>,
          onClick: () => {
            onSubmit();
            return false;
          },
          isDisabled: !Form2.canSubmit(group),
        },
      ]}
      isDisabled={group.isPending}
    >
      <form onSubmit={submit}>
        <Column>
          <Form2.TextField
            maxlength={128}
            counter
            name="text"
            control={group.controls.text}
            label={t`Custom status`}
            placeholder={t`What are you up to?`}
          />
          <Ideas>
            <For each={ideas()}>
              {(idea) => (
                <Button
                  size="sm"
                  variant="tonal"
                  onPress={() => {
                    group.controls.text.setValue(idea);
                    group.controls.text.markDirty(true);
                  }}
                >
                  <span>
                    <TextWithEmoji content={idea} />
                  </span>
                </Button>
              )}
            </For>
          </Ideas>
        </Column>
      </form>
    </Dialog>
  );
}

const Ideas = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "6px" },
});
