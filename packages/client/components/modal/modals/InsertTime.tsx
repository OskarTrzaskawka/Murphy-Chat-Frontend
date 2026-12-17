import { createFormControl, createFormGroup } from "solid-forms";
import { For } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import { useTime } from "@murphy/i18n";
import { Column, Dialog, DialogProps, Form2, MenuItem } from "@murphy/ui";

import { Modals } from "../types";

/** What the letters in `<t:…:F>` look like */
const FORMATS = {
  f: "D MMMM YYYY LT",
  F: "dddd, D MMMM YYYY LT",
  D: "D MMMM YYYY",
  t: "LT",
  R: null,
};

/**
 * Write a time that everyone sees in their own time zone
 */
export function InsertTimeModal(
  props: DialogProps & Modals & { type: "insert_time" },
) {
  const { t } = useLingui();
  const dayjs = useTime();

  const group = createFormGroup({
    time: createFormControl(
      dayjs().add(1, "hour").startOf("hour").format("YYYY-MM-DDTHH:mm"),
    ),
    format: createFormControl("f"),
  });

  const time = () => dayjs(group.controls.time.value);

  function onSubmit() {
    if (!time().isValid()) return;
    props.onInsert(`<t:${time().unix()}:${group.controls.format.value}> `);
    props.onClose();
  }

  return (
    <Dialog
      minWidth={360}
      show={props.show}
      onClose={props.onClose}
      title={<Trans>Insert a time</Trans>}
      actions={[
        { text: <Trans>Close</Trans> },
        {
          text: <Trans>Insert</Trans>,
          onClick: () => {
            onSubmit();
            return false;
          },
          isDisabled: !time().isValid(),
        },
      ]}
    >
      <Column gap="lg">
        <span>
          <Trans>Everyone sees it in their own time zone.</Trans>
        </span>
        <Form2.TextField
          type="datetime-local"
          name="time"
          control={group.controls.time}
          label={t`Date and time`}
        />
        <Form2.Select label={t`Look`} control={group.controls.format}>
          <For each={Object.entries(FORMATS)}>
            {([letter, format]) => (
              <MenuItem value={letter}>
                {time().isValid()
                  ? format
                    ? time().format(format)
                    : time().fromNow()
                  : "…"}
              </MenuItem>
            )}
          </For>
        </Form2.Select>
      </Column>
    </Dialog>
  );
}
