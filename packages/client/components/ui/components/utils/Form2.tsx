import { IFormGroup } from "solid-forms";
import {
  FormButtonGroup,
  FormCheckbox,
  FormRadio,
  FormSlider,
  FormTextEditor,
  FormTextField,
} from "./form/fields";
import { FormFileInput } from "./form/FormFileInput";
import { FormSelect, FormVirtualSelect } from "./form/select";
import {
  FormResetButton,
  FormSubmitButton,
  canSubmit,
  resetGeneric,
  useSubmitHandler,
} from "./form/submit";
export { FormSelect } from "./form/select";

export const Form2 = {
  TextField: FormTextField,
  TextEditor: FormTextEditor,
  Select: FormSelect,
  FileInput: FormFileInput,
  Checkbox: FormCheckbox,
  Radio: FormRadio,
  ButtonGroup: FormButtonGroup,
  VirtualSelect: FormVirtualSelect,
  Slider: FormSlider,
  Reset: FormResetButton,
  Submit: FormSubmitButton,
  canSubmit,
  reset: (group: IFormGroup, onReset?: () => void) => {
    resetGeneric(group, true);
    onReset?.();
  },
  useSubmitHandler,
};
