import { type ComponentProps, lazy, Suspense } from "solid-js";

const load = () => import("./TextEditor");
const Editor = lazy(async () => ({ default: (await load()).TextEditor }));

/**
 * Text field with formatting. The editor behind it is large, so it isn't part
 * of what everybody has to download before they see anything.
 */
export function TextEditor(props: ComponentProps<typeof Editor>) {
  return (
    // one line high, so the field doesn't jump
    <Suspense fallback={<div style={{ flex: 1, "min-height": "1.5em" }} />}>
      <Editor {...props} />
    </Suspense>
  );
}

/** Get the editor while nothing else is going on */
export const preloadTextEditor = () => void load().catch(() => {});
