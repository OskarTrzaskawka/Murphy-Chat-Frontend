import { VirtualContainer } from "@murphy/ui/components/utils/VirtualContainer";
import { type IFormControl } from "solid-forms";
import {
  type JSX,
  ComponentProps,
  For,
  Match,
  Show,
  Switch,
  splitProps,
} from "solid-js";
import { css } from "styled-system/css";
import { Checkbox, FloatingSelect } from "../../design";

/**
 * Form wrapper for FloatingSelect
 *
 * Note: If control is 'required', an '*' will only appear if the control has a label.
 * Required will still be enforced, this is just visual.
 */
export function FormSelect(
  props: { control: IFormControl<string>; label?: string } & Omit<
    ComponentProps<typeof FloatingSelect>,
    "value" | "label" | "required" | "disabled" | "onChange"
  >,
) {
  const [local, others] = splitProps(props, ["control", "children"]);

  return (
    <>
      <FloatingSelect
        {...others}
        value={local.control.value}
        required={local.control.isRequired as never}
        disabled={local.control.isDisabled}
        onChange={(e) => {
          local.control.setValue(e.currentTarget.value || "");
          local.control.markDirty(true);
        }}
      >
        {local.children}
      </FloatingSelect>

      <Show when={local.control.isTouched && !local.control.isValid}>
        <For each={Object.keys(local.control.errors!)}>
          {(errorMsg: string) => <small>{errorMsg}</small>}
        </For>
      </Show>
    </>
  );
}

/**
 * Form element for virtual selection
 */
export function FormVirtualSelect<K, T>(props: {
  control: IFormControl<K[]>;
  items: { item: T; value: K }[];
  children: (item: T, selected?: boolean) => JSX.Element;
  itemHeight?: number;
  selectHeight?: string;
  isMaxHeight?: boolean;
  multiple?: boolean;
}) {
  let ref;

  return (
    <div
      ref={ref}
      use:scrollable
      style={
        props.isMaxHeight
          ? {
              "max-height": props.selectHeight ?? "320px",
            }
          : {
              height: props.selectHeight ?? "320px",
            }
      }
    >
      <VirtualContainer
        items={props.items}
        scrollTarget={ref}
        itemSize={{ height: props.itemHeight ?? 40 }}
      >
        {(item) => (
          <div
            style={{
              ...item.style,
              width: "100%",
            }}
            onClick={() => {
              if (!props.multiple) {
                props.control.setValue(
                  props.control.value[0] === item.item.value &&
                    !props.control.isRequired
                    ? []
                    : [item.item.value],
                );
              }
            }}
          >
            <Switch
              fallback={props.children(
                item.item.item,
                props.control.value.includes(item.item.value),
              )}
            >
              <Match when={props.multiple}>
                <Checkbox
                  class={css({ width: "100%" })}
                  onChange={(checked) =>
                    props.control.setValue([
                      ...props.control.value.filter(
                        (entry) => entry !== item.item.value,
                      ),
                      ...(checked ? [item.item.value] : []),
                    ])
                  }
                  checked={props.control.value.includes(item.item.value)}
                >
                  {props.children(item.item.item)}
                </Checkbox>
              </Match>
            </Switch>
          </div>
        )}
      </VirtualContainer>
    </div>
  );
}
