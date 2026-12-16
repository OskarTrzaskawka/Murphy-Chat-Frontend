import { createEffect, onCleanup } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

type Field = HTMLElement & {
  validity: ValidityState;
  /** Text that mdui shows instead of the browser's own message */
  error?: string;
  type?: string;
  minlength?: number;
  maxlength?: number;
};

/**
 * Explain invalid values in the app's language. Without this, the browser shows
 * its own message in the language of the operating system.
 */
export function useFieldMessage(ref: () => Field | undefined) {
  const { t } = useLingui();

  function message(field: Field) {
    const { validity } = field;

    if (validity.valueMissing) return t`Fill in this field.`;
    if (validity.typeMismatch)
      return field.type === "email"
        ? t`Enter a full email address, such as name@example.com.`
        : t`Enter a full address that starts with https://`;
    if (validity.tooShort)
      return t`This is too short, use at least ${field.minlength ?? 1} characters.`;
    if (validity.tooLong)
      return t`This is too long, use at most ${field.maxlength ?? 1} characters.`;
    if (
      validity.rangeOverflow ||
      validity.rangeUnderflow ||
      validity.stepMismatch
    )
      return t`This number is outside the allowed range.`;

    return t`Check this value, the format isn't right.`;
  }

  createEffect(() => {
    const field = ref();
    if (!field) return;

    const update = () => {
      // the inner input doesn't exist until the component has rendered
      try {
        field.error = field.validity.valid ? undefined : message(field);
      } catch {
        field.error = undefined;
      }
    };

    // runs again when the language changes, as `t` is tracked here
    void t`Fill in this field.`;
    update();

    for (const event of ["input", "change", "invalid", "blur"])
      field.addEventListener(event, update);
    onCleanup(() => {
      for (const event of ["input", "change", "invalid", "blur"])
        field.removeEventListener(event, update);
    });
  });
}
