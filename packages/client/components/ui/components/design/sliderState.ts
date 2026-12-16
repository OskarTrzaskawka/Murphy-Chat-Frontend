import {
  type JSX,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import { type Slider2Props } from "./Slider";
import {
  HANDLE_PRESSED_THICKNESS,
  HANDLE_THICKNESS,
  INSIDE_CORNER,
  MAX_STOPS,
  SIZES,
  TRACK_GAP,
} from "./sliderSizes";

const numberFormat = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 2,
});

/**
 * Value, dragging and keyboard control of a slider
 */
export function useSlider(props: Slider2Props) {
  const [dragging, setDragging] = createSignal(false);
  const [focusVisible, setFocusVisible] = createSignal(false);
  const [trackSize, setTrackSize] = createSignal({ width: 0, height: 0 });
  const [draftValue, setDraftValue] = createSignal<number>();

  const elements: { track?: HTMLDivElement; input?: HTMLInputElement } = {};
  let dragStartValue: number;

  const orientation = () => props.orientation ?? "horizontal";
  const verticalDirection = () => props.verticalDirection ?? "bottom-to-top";
  const isVertical = () => orientation() === "vertical";
  const isReversed = () =>
    isVertical() && verticalDirection() === "bottom-to-top";
  const size = () => SIZES[props.size ?? "xs"];

  const min = () => props.min ?? 0;
  const max = () => Math.max(props.max ?? 100, min());
  const range = () => max() - min();
  const step = () => props.step ?? 1;
  const nativeStep = () => (step() > 0 ? step() : "any");

  const clampValue = (value: number) =>
    Math.min(max(), Math.max(min(), Number.isFinite(value) ? value : min()));

  const snappedValue = (value: number) => {
    if (!(step() > 0)) return value;

    const snapped = min() + Math.round((value - min()) / step()) * step();
    return Number(snapped.toFixed(10));
  };

  const currentValue = () => clampValue(draftValue() ?? props.value);

  const progress = createMemo(() => {
    if (range() <= 0) return 0;

    return Math.min(1, Math.max(0, (currentValue() - min()) / range()));
  });

  /**
   * Position of the handle on the visual axis (top to bottom).
   * Vertical sliders start at the bottom by default.
   */
  const position = () => (isReversed() ? 1 - progress() : progress());

  const trackLength = () =>
    isVertical() ? trackSize().height : trackSize().width;

  const iconCovered = () => {
    const length = trackLength();
    if (length <= 0) return false;

    const clearance = HANDLE_THICKNESS / 2 + TRACK_GAP;
    return progress() * length - clearance >= size().iconPadding + size().icon;
  };

  const showIcon = () =>
    !!props.insetIcon &&
    (trackLength() <= 0 ||
      trackLength() >= size().icon + size().iconPadding * 2);

  const stops = createMemo(() => {
    if (!props.showStops) return [];

    const increment = step();
    if (!(increment > 0) || range() <= 0) return [];

    const count = Math.floor(range() / increment + 1e-9) + 1;
    if (count < 2) return [];

    const stride = Math.max(1, Math.ceil(count / MAX_STOPS));
    const values: number[] = [];

    for (let index = 0; index < count; index += stride) {
      values.push(min() + index * increment);
    }

    const last = min() + (count - 1) * increment;
    if (values[values.length - 1] !== last) values.push(last);

    return values;
  });

  const formattedValue = (value: number) =>
    props.labelFormatter?.(value) ?? numberFormat.format(value);

  const indicatorVisible = () =>
    (props.showValueIndicator ?? true) &&
    !props.disabled &&
    (dragging() || focusVisible());

  const emitInput = (value: number) => {
    props.onInput?.({ currentTarget: { value } });
  };

  const emitChange = (value: number) => {
    props.onChange?.({ currentTarget: { value } });
  };

  const updateValue = (next: number) => {
    const clamped = clampValue(snappedValue(next));
    return clamped === currentValue() ? undefined : clamped;
  };

  const updateFromPointer = (event: PointerEvent) => {
    const rect = elements.track?.getBoundingClientRect();
    if (!rect) return undefined;

    let fraction: number;
    if (isVertical()) {
      fraction = (event.clientY - rect.top) / rect.height;
      if (isReversed()) fraction = 1 - fraction;
    } else {
      fraction = (event.clientX - rect.left) / rect.width;
    }

    fraction = Math.min(1, Math.max(0, fraction));
    const next = updateValue(min() + fraction * range());
    if (next !== undefined) {
      setDraftValue(next);
      emitInput(next);
    }

    return next;
  };

  const endDrag = (value?: number) => {
    if (!dragging()) return;

    setDragging(false);
    if (value !== undefined && value !== dragStartValue) emitChange(value);
  };

  const onPointerDown = (
    event: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    if (props.disabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.preventDefault();
    event.stopPropagation();

    elements.input?.focus({ preventScroll: true });
    dragStartValue = currentValue();
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  };

  const onPointerMove = (
    event: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    if (!dragging()) return;

    event.preventDefault();
    updateFromPointer(event);
  };

  const onPointerUp = (
    event: PointerEvent & { currentTarget: HTMLDivElement },
  ) => {
    if (!dragging()) return;

    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const updated = updateFromPointer(event);
    endDrag(updated ?? currentValue());
  };

  const onNativeInput = (
    event: InputEvent & { currentTarget: HTMLInputElement },
  ) => {
    const parsed = parseFloat(event.currentTarget.value);
    if (!Number.isFinite(parsed)) return;

    const next = updateValue(parsed);
    if (next !== undefined) {
      setDraftValue(next);
      emitInput(next);
    }
  };

  const onNativeChange = (
    event: Event & { currentTarget: HTMLInputElement },
  ) => {
    const parsed = parseFloat(event.currentTarget.value);
    if (Number.isFinite(parsed)) {
      const value = clampValue(parsed);
      if (value !== props.value) emitChange(value);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (props.disabled) return;

    const increment = step() > 0 ? step() : range() / 100;
    const upDirection =
      isVertical() && verticalDirection() === "top-to-bottom" ? -1 : 1;
    let next: number | undefined;

    switch (event.key) {
      case "ArrowRight":
        next = currentValue() + increment;
        break;
      case "ArrowLeft":
        next = currentValue() - increment;
        break;
      case "ArrowUp":
        next = currentValue() + increment * upDirection;
        break;
      case "ArrowDown":
        next = currentValue() - increment * upDirection;
        break;
      case "PageUp":
        next = currentValue() + increment * 10;
        break;
      case "PageDown":
        next = currentValue() - increment * 10;
        break;
      case "Home":
        next = min();
        break;
      case "End":
        next = max();
        break;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    setFocusVisible(true);

    const updated = updateValue(next);
    if (updated !== undefined) {
      setDraftValue(updated);
      emitInput(updated);
      emitChange(updated);
    }
  };

  createEffect(() =>
    on(
      () => props.value,
      (n) => {
        if (draftValue() !== n) {
          setDraftValue(undefined);
        }
      },
    ),
  );

  onMount(() => {
    const track = elements.track;
    if (!track) return;

    const update = () =>
      setTrackSize({
        width: track.offsetWidth,
        height: track.offsetHeight,
      });

    update();

    const observer = new ResizeObserver(update);
    observer.observe(track);
    onCleanup(() => observer.disconnect());
  });

  const rootStyle = (): JSX.CSSProperties => ({
    "--slider-progress": `${progress() * 100}%`,
    "--slider-position": `${position() * 100}%`,
    "--slider-track-height": `${size().track}px`,
    "--slider-track-corner": `${size().corner}px`,
    "--slider-inside-corner": `${INSIDE_CORNER}px`,
    "--slider-handle-size": `${size().handle}px`,
    "--slider-handle-thickness-current": `${dragging() || focusVisible() ? HANDLE_PRESSED_THICKNESS : HANDLE_THICKNESS}px`,
    "--slider-focus-outline": focusVisible()
      ? "2px solid var(--md-sys-color-primary)"
      : "none",
    "--slider-indicator-scale": indicatorVisible() ? 1 : 0,
    "--slider-icon-size": `${size().icon}px`,
    "--slider-icon-padding": `${size().iconPadding}px`,
    "--slider-icon-color": iconCovered()
      ? "var(--slider-icon-active-color)"
      : "var(--slider-icon-inactive-color)",
    ...(props.style ?? {}),
  });

  const stopStyle = (stop: number): JSX.CSSProperties => {
    const fraction = range() > 0 ? (stop - min()) / range() : 0;
    const visualFraction = isReversed() ? 1 - fraction : fraction;
    const inset = size().corner;

    if (isVertical()) {
      return {
        top: `calc(${inset}px + (100% - ${inset * 2}px) * ${visualFraction})`,
        left: "50%",
      };
    }

    return {
      left: `calc(${inset}px + (100% - ${inset * 2}px) * ${visualFraction})`,
      top: "50%",
    };
  };

  /**
   * Continuous sliders have a single stop indicator one corner in from the
   * end of the inactive track.
   */
  const endStopStyle = (): JSX.CSSProperties => {
    const inset = size().corner;

    if (isVertical()) {
      return {
        left: "50%",
        top: isReversed() ? `${inset}px` : `calc(100% - ${inset}px)`,
      };
    }

    return {
      left: `calc(100% - ${inset}px)`,
      top: "50%",
    };
  };

  return {
    setFocusVisible,
    elements,
    orientation,
    verticalDirection,
    isVertical,
    min,
    max,
    step,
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
  };
}
