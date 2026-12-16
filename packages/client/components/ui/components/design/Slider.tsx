import "mdui/components/slider.js";
import {
  type JSX,
  For,
  Show,
  createEffect,
  createSignal,
  on,
  splitProps,
} from "solid-js";
import {
  type Orientation,
  type Size,
  type VerticalDirection,
} from "./sliderSizes";
import { useSlider } from "./sliderState";
import {
  activeTrackClass,
  handleClass,
  iconClass,
  inactiveTrackClass,
  nativeInputClass,
  root,
  stopClass,
  trackAreaClass,
  valueIndicatorClass,
} from "./sliderStyles";

type Props = Omit<
  JSX.HTMLAttributes<HTMLInputElement>,
  "onChange" | "onInput"
> & {
  min?: number;
  max?: number;
  step?: number;
  value: number;
  tickmarks?: boolean;
  labelFormatter?: (value: number) => string;
  onChange?: (event: { currentTarget: { value: number } }) => void;
  onInput?: (event: { currentTarget: { value: number } }) => void;
};

/**
 * Sliders let users make selections from a range of values
 *
 * @library MDUI
 * @specification https://m3.material.io/components/sliders
 */
export function Slider(props: Props) {
  const [ref, setRef] = createSignal<{
    labelFormatter?: (value: number) => string;
  }>();

  const [local, rest] = splitProps(props, ["labelFormatter"]);

  createEffect(
    on(ref, (ref) => {
      if (ref && local.labelFormatter) {
        ref.labelFormatter = local.labelFormatter;
      }
    }),
  );

  return <mdui-slider ref={setRef} {...rest} />;
}

export type Slider2Props = {
  value: number;
  min?: number;
  max?: number;
  /**
   * Value increment. Use `0` for a continuous slider.
   * @default 1
   */
  step?: number;
  orientation?: Orientation;
  verticalDirection?: VerticalDirection;
  size?: Size;
  showStops?: boolean;
  showValueIndicator?: boolean;
  insetIcon?: JSX.Element;
  labelFormatter?: (value: number) => string;
  disabled?: boolean;
  name?: string;
  id?: string;
  class?: string;
  style?: JSX.CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  onChange?: (event: { currentTarget: { value: number } }) => void;
  onInput?: (event: { currentTarget: { value: number } }) => void;
};

/**
 * Sliders let users make selections from a range of values
 *
 * @specification https://m3.material.io/components/sliders
 */
export function Slider2(props: Slider2Props) {
  const {
    setFocusVisible,
    elements,
    orientation,
    verticalDirection,
    isVertical,
    min,
    max,
    nativeStep,
    currentValue,
    showIcon,
    stops,
    formattedValue,
    endDrag,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onNativeInput,
    onNativeChange,
    onKeyDown,
    rootStyle,
    stopStyle,
    endStopStyle,
  } = useSlider(props);

  return (
    <div
      class={`${root({ orientation: orientation(), disabled: props.disabled })} ${props.class ?? ""}`}
      style={rootStyle()}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        endDrag();
      }}
    >
      <div
        class={trackAreaClass({ orientation: orientation() })}
        ref={(el) => (elements.track = el)}
        aria-hidden="true"
      >
        <div
          class={inactiveTrackClass({
            orientation: orientation(),
            verticalDirection: isVertical() ? verticalDirection() : undefined,
          })}
        />
        <div
          class={activeTrackClass({
            orientation: orientation(),
            verticalDirection: isVertical() ? verticalDirection() : undefined,
          })}
        />

        <Show when={!props.showStops}>
          <div
            class={stopClass()}
            style={{
              ...endStopStyle(),
              background: "var(--slider-stop-end-color)",
            }}
          />
        </Show>

        <For each={stops()}>
          {(stop) => (
            <Show when={Math.abs(stop - currentValue()) > 1e-9}>
              <div
                class={stopClass()}
                style={{
                  ...stopStyle(stop),
                  background:
                    stop < currentValue()
                      ? "var(--slider-stop-active-color)"
                      : "var(--slider-stop-inactive-color)",
                }}
              />
            </Show>
          )}
        </For>

        <Show when={showIcon()}>
          <span
            class={iconClass({
              orientation: orientation(),
              verticalDirection: isVertical() ? verticalDirection() : undefined,
            })}
          >
            {props.insetIcon}
          </span>
        </Show>

        <div class={handleClass({ orientation: orientation() })} />
        <div class={valueIndicatorClass({ orientation: orientation() })}>
          {formattedValue(currentValue())}
        </div>
      </div>

      <input
        class={nativeInputClass()}
        ref={(el) => (elements.input = el)}
        type="range"
        min={min()}
        max={max()}
        step={nativeStep()}
        value={currentValue()}
        disabled={props.disabled}
        name={props.name}
        id={props.id}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        aria-orientation={orientation()}
        aria-valuetext={formattedValue(currentValue())}
        onInput={onNativeInput}
        onChange={onNativeChange}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          setFocusVisible(event.currentTarget.matches(":focus-visible"));
        }}
        onBlur={() => {
          setFocusVisible(false);
          endDrag(currentValue());
        }}
      />
    </div>
  );
}
