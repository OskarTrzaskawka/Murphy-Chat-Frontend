import {
  Accessor,
  For,
  JSX,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
} from "solid-js";

type Size = { width?: number; height: number };

export interface VirtualItemProps<T> {
  item: T;
  index: number;
  /** Only one item is part of the tab order, the arrow keys reach the rest */
  tabIndex: number;
  style: JSX.CSSProperties;
}

interface Props<T> {
  items: readonly T[];

  /**
   * Element that scrolls, found automatically if left out
   */
  scrollTarget?: HTMLElement;

  /**
   * Size of one item, optionally based on the width of the list
   */
  itemSize: Size | ((width: number) => Size);

  /**
   * How much higher than the others an item is, only for lists with one column
   */
  extraHeight?: (item: T) => number;

  /**
   * Number of columns based on the width of the list
   */
  crossAxisCount?: (width: number) => number;

  children: (props: VirtualItemProps<T>) => JSX.Element;
}

/** Distance outside of the visible area that is rendered too */
const OVERSCAN = 200;

function scrollParent(element: HTMLElement) {
  let parent = element.parentElement;
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY))
    parent = parent.parentElement;
  return parent ?? document.documentElement;
}

/**
 * List or grid that only renders the items on screen
 */
export function VirtualContainer<T>(props: Props<T>) {
  let container!: HTMLDivElement;
  let scroller: HTMLElement | undefined;

  const [width, setWidth] = createSignal(0);
  const [view, setView] = createSignal<[top: number, bottom: number]>([0, 0], {
    equals: (a, b) => a[0] === b[0] && a[1] === b[1],
  });
  const [focused, setFocused] = createSignal(0);

  const size = createMemo(() =>
    typeof props.itemSize === "function"
      ? props.itemSize(width())
      : props.itemSize,
  );
  const columns = createMemo(() =>
    Math.max(1, Math.floor(props.crossAxisCount?.(width()) ?? 1)),
  );

  /** Visible part of the list, in pixels from its top */
  function measure() {
    if (!scroller) return;
    const top =
      scroller.getBoundingClientRect().top -
      container.getBoundingClientRect().top;
    setWidth(container.clientWidth);
    setView([Math.floor(top), Math.ceil(top + scroller.clientHeight)]);
  }

  onMount(() => {
    // the parent may not be in the page yet
    const observer = new ResizeObserver(() => {
      if (!scroller && container.isConnected) {
        scroller = props.scrollTarget ?? scrollParent(container);
        scroller.addEventListener("scroll", measure, { passive: true });
        observer.observe(scroller);
      }
      measure();
    });
    observer.observe(container);
    onCleanup(() => {
      observer.disconnect();
      scroller?.removeEventListener("scroll", measure);
    });
  });

  const rows = () => Math.ceil(props.items.length / columns());

  /** Where each row starts, and as the last one where the list ends */
  const offsets = createMemo(() => {
    const { height } = size();
    const extra = columns() === 1 ? props.extraHeight : undefined;
    let top = 0;
    const tops = [0];
    for (let row = 0; row < rows(); row++)
      tops.push((top += height + (extra?.(props.items[row]) ?? 0)));
    return tops;
  });
  const rowHeight = (row: number) =>
    (offsets()[row + 1] ?? 0) - (offsets()[row] ?? 0);

  /** Row at this distance from the top */
  function rowAt(y: number) {
    const tops = offsets();
    let low = 0;
    let high = tops.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (tops[middle] <= y) low = middle;
      else high = middle - 1;
    }
    return low;
  }

  const positions = createMemo(() => {
    const [top, bottom] = view();
    if (!width()) return [];
    const first = rowAt(top - OVERSCAN);
    const last = Math.min(rows(), rowAt(bottom + OVERSCAN) + 1);
    const start = first * columns();
    const end = Math.min(props.items.length, last * columns());
    return Array.from(
      { length: Math.max(0, end - start) },
      (_, i) => start + i,
    );
  });

  const tabStop = () => Math.min(focused(), props.items.length - 1);

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowUp: -columns(),
      ArrowDown: columns(),
      ArrowLeft: columns() > 1 ? -1 : 0,
      ArrowRight: columns() > 1 ? 1 : 0,
      Home: -props.items.length,
      End: props.items.length,
    };
    const step = steps[event.key];
    if (!step || !scroller) return;
    if (event.target instanceof HTMLInputElement) return;

    event.preventDefault();
    const next = Math.max(
      0,
      Math.min(props.items.length - 1, tabStop() + step),
    );
    setFocused(next);

    const row = Math.floor(next / columns());
    const top = offsets()[row];
    const end = top + rowHeight(row);
    const [from, to] = view();
    if (top < from) scroller.scrollBy({ top: top - from });
    else if (end > to) scroller.scrollBy({ top: end - to });

    measure();
    const element = container.children[positions().indexOf(next)];
    const target = element?.matches("[tabindex],a,button")
      ? element
      : element?.querySelector("[tabindex],a,button");
    (target as HTMLElement | undefined)?.focus({ preventScroll: true });
  }

  function onFocusIn(event: FocusEvent) {
    const index = [...container.children].findIndex((child) =>
      child.contains(event.target as Node),
    );
    if (index !== -1) setFocused(positions()[index]);
  }

  return (
    <div
      ref={container}
      onKeyDown={onKeyDown}
      onFocusIn={onFocusIn}
      style={{
        position: "relative",
        "flex-shrink": 0,
        width: "100%",
        height: `${offsets()[rows()]}px`,
      }}
    >
      <For each={positions()}>
        {(index) => {
          // an item can be gone a moment before its element is
          const item: Accessor<T> = createMemo<T>(
            (last) => props.items[index] ?? last!,
          );
          return props.children({
            index,
            get item() {
              return item();
            },
            get tabIndex() {
              return index === tabStop() ? 0 : -1;
            },
            get style() {
              const { width } = size();
              const column = index % columns();
              const row = Math.floor(index / columns());
              return {
                position: "absolute",
                top: 0,
                left: 0,
                "box-sizing": "border-box",
                // not "strict", decorations of avatars reach over the edge
                contain: "size layout style",
                height: `${rowHeight(row)}px`,
                width: width ? `${width}px` : "100%",
                transform: `translate(${column * (width ?? 0)}px, ${offsets()[row] ?? 0}px)`,
              } as JSX.CSSProperties;
            },
          });
        }}
      </For>
    </div>
  );
}
