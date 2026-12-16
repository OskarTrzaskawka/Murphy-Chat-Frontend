import { Trans } from "@lingui/solid/macro";
import { IFormGroup } from "solid-forms";
import { type JSX } from "solid-js";
import { Button } from "../../design";

/**
 * Form reset button
 */
export const FormResetButton = (props: {
  group: IFormGroup;
  onReset: () => void;
  children?: JSX.Element;
}) => {
  return (
    <Button
      variant="text"
      onPress={() => {
        resetGeneric(props.group, true);
        props.onReset();
      }}
      isDisabled={!props.group.isDirty}
    >
      {props.children ?? <Trans>Reset</Trans>}
    </Button>
  );
};

/**
 * Form submission button
 */
export const FormSubmitButton = (props: {
  group: IFormGroup;
  children: JSX.Element;
  requireDirty?: boolean;
}) => {
  return (
    <Button
      type="submit"
      isDisabled={
        !canSubmit(props.group) || (!props.group.isDirty && props.requireDirty)
      }
    >
      {props.children}
    </Button>
  );
};

/**
 * Compute whether we can submit this group
 * @param group Group
 * @returns Whether we can submit
 */
export function canSubmit(group: IFormGroup) {
  if (group.isDisabled || group.isPending || !group.isValid) return false;

  for (const control in group.controls) {
    const element = group.controls[control];
    if (element.isRequired) {
      const value = element.value;

      if (Array.isArray(value) && value.length === 0) {
        return false;
      } else if (!value) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Generic 'reset' of form group
 * @param group Form Group
 * @param includingFields Whether to also reset fields
 */
export function resetGeneric(group: IFormGroup, includingFields: boolean) {
  if (includingFields) {
    for (const control of Object.values(group.controls)) {
      control.markDirty(false);
      control.markTouched(false);
    }
  }

  group.markPending(false);
  group.markSubmitted(true);
}

/**
 * Create a new submission handler
 * @param group Form Group
 * @param handler Handler for submission
 * @param onReset Handler to reset form state
 * @returns Function for onSubmit handler of form
 */
export function useSubmitHandler(
  group: IFormGroup,
  handler: () => Promise<void> | void,
  onReset?: () => void,
) {
  return async (e: Event) => {
    e.preventDefault();

    for (const control of Object.values(group.controls)) {
      control.markTouched(true);
    }

    if (!canSubmit(group)) return false;

    group.markPending(true);

    try {
      await handler();
      resetGeneric(group, true);
      onReset?.();
      return true;
    } catch (err) {
      group.setErrors({
        error: err,
      });

      resetGeneric(group, false);
      return false;
    } finally {
      group.markPending(false);
    }
  };
}
