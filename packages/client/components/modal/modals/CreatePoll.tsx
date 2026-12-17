import { createFormControl, createFormGroup } from "solid-forms";

import { Trans, useLingui } from "@lingui/solid/macro";

import { Column, Dialog, DialogProps, Form2 } from "@murphy/ui";

import { useModals } from "..";
import { Modals } from "../types";

const DIGITS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

/**
 * Ask a question that people answer by pressing a number
 */
export function CreatePollModal(
  props: DialogProps & Modals & { type: "create_poll" },
) {
  const { t } = useLingui();
  const { showError } = useModals();

  const group = createFormGroup({
    // eslint-disable-next-line solid/reactivity
    question: createFormControl(props.question ?? ""),
    answers: createFormControl(""),
  });

  const question = () => group.controls.question.value.trim();
  const answers = () =>
    group.controls.answers.value
      .split("\n")
      .map((answer) => answer.trim())
      .filter((answer) => answer);
  const canSend = () =>
    !group.isPending &&
    !!question() &&
    answers().length > 1 &&
    answers().length <= DIGITS.length;

  async function onSubmit() {
    if (!canSend()) return;

    try {
      await props.channel.sendMessage({
        embeds: [
          {
            title: `📊 ${question()}`,
            description: answers()
              .map((answer, index) => `${DIGITS[index]} ${answer}`)
              .join("\n\n"),
            colour: "#ff6b5e",
          },
        ],
        interactions: {
          reactions: DIGITS.slice(0, answers().length),
          restrict_reactions: true,
        },
      });
      props.onClose();
    } catch (error) {
      showError(error);
    }
  }

  const submit = Form2.useSubmitHandler(group, onSubmit);

  return (
    <Dialog
      minWidth={420}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Create a poll</Trans>}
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
          <Form2.TextField
            maxlength={96}
            counter
            name="question"
            control={group.controls.question}
            label={t`Question`}
          />
          <Form2.TextField
            autosize
            min-rows={4}
            max-rows={10}
            maxlength={1800}
            name="answers"
            control={group.controls.answers}
            label={t`Answers, each in its own line`}
            helper={t`From 2 to 10`}
          />
        </Column>
      </form>
    </Dialog>
  );
}
