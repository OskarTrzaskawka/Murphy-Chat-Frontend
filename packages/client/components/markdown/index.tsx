import { html } from "property-information";
import { createEffect, createMemo, createSignal, on, untrack } from "solid-js";
import { VFile } from "vfile";
import { components, replyComponents } from "./components";
import { injectEmojiSize } from "./emoji/util";
import {
  htmlPipeline,
  loadRichPipeline,
  NEEDS_RICH,
  replyPipeline,
  richPipeline,
} from "./pipelines";
import { sanitise } from "./sanitise";
import { childrenToSolid } from "./solid-markdown/ast-to-solid";
import { defaults } from "./solid-markdown/defaults";

export interface MarkdownProps {
  /**
   * Content to render
   */
  content?: string;

  /**
   * Whether to prevent big emoji from rendering
   */
  disallowBigEmoji?: boolean;
}

export { Emoji } from "./emoji/Emoji";
export { TextWithEmoji } from "./emoji/TextWithEmoji";

export function renderSimpleMarkdown(content: string) {
  const file = new VFile();
  file.value = sanitise(content);

  const hastNode = replyPipeline.runSync(replyPipeline.parse(file), file);

  if (hastNode.type !== "root") {
    throw new TypeError("Expected a `root` node");
  }

  return childrenToSolid(
    {
      options: {
        ...defaults,
        // @ts-expect-error it doesn't like the td component
        components: replyComponents(),
      },
      schema: html,
      listDepth: 0,
    },
    hastNode,
  );
}

/**
 * Remark renderer component
 */
export function Markdown(props: MarkdownProps) {
  /**
   * Render some given Markdown content
   * @param content content
   */
  function render(content = "") {
    const file = new VFile();
    file.value = sanitise(content);

    const pipeline =
      (NEEDS_RICH.test(content) && richPipeline()) || htmlPipeline;
    const hastNode = pipeline.runSync(pipeline.parse(file), file);

    if (hastNode.type !== "root") {
      throw new TypeError("Expected a `root` node");
    }

    injectEmojiSize(props, hastNode as never);

    return childrenToSolid(
      {
        options: {
          ...defaults,
          // @ts-expect-error it doesn't like the td component
          components: components(),
        },
        schema: html,
        listDepth: 0,
      },
      hastNode,
    );
  }

  /** Changes once the libraries this message needs have loaded */
  const rich = createMemo(() => {
    if (!NEEDS_RICH.test(props.content ?? "")) return;
    loadRichPipeline();
    return richPipeline();
  });

  // Render once immediately

  const [children, setChildren] = createSignal(
    untrack(() => render(props.content)),
  );

  // If it ever updates, re-render the whole tree:
  createEffect(
    on(
      () => [props.content, rich()] as const,
      ([content]) => setChildren(render(content)),
      { defer: true },
    ),
  );

  // Give it to Solid:
  return <>{children()}</>;
}
