import { ComponentProps, JSX } from "solid-js";
import * as elements from "./elements";
import { RenderCodeblock } from "./plugins/Codeblock";
import { RenderAnchor } from "./plugins/anchors";
import { RenderCustomEmoji } from "./plugins/customEmoji";
import { RenderMention } from "./plugins/mentions";
import { RenderSpoiler } from "./plugins/spoiler";
import { RenderTimestamp } from "./plugins/timestamps";
import { RenderUnicodeEmoji } from "./plugins/unicodeEmoji";

/**
 * Empty component
 */
const Null = () => null;

function RenderOrderedList(props: {
  start?: string;
  style?: Record<string, unknown>;
  [key: string]: unknown;
}) {
  return (
    <elements.orderedList
      {...props}
      style={{
        ...(props.start
          ? { "--start-number": (parseInt(props.start, 10) - 1).toString() }
          : {}),
        ...props.style,
      }}
    />
  );
}

/**
 * Custom Markdown components
 */
export const components = () => ({
  unicodeEmoji: RenderUnicodeEmoji,
  customEmoji: RenderCustomEmoji,
  mention: RenderMention,
  timestamp: RenderTimestamp,
  spoiler: RenderSpoiler,

  a: RenderAnchor,
  p: elements.paragraph,
  em: elements.emphasis,
  strong: elements.strong,
  del: elements.strikethrough,
  h1: elements.heading1,
  h2: elements.heading2,
  h3: elements.heading3,
  h4: elements.heading4,
  h5: elements.heading5,
  h6: elements.heading6,
  pre: RenderCodeblock,
  li: elements.listItem,
  ul: elements.unorderedList,
  ol: RenderOrderedList,
  blockquote: elements.blockquote,
  table: elements.table,
  th: elements.tableHeader,
  td: elements.tableElement,
  code: elements.code,
  time: elements.time,

  // Block image elements
  img: Null,
  // Catch literally everything else just in case
  video: Null,
  figure: Null,
  picture: Null,
  source: Null,
  audio: Null,
  script: Null,
  style: Null,
});

export const replyComponents = () => ({
  unicodeEmoji: RenderUnicodeEmoji,
  customEmoji: RenderCustomEmoji,
  mention: (props: ComponentProps<typeof RenderMention>) => {
    // eslint-disable-next-line solid/reactivity
    props.disabled = true;
    return RenderMention(props);
  },
  spoiler: (props: ComponentProps<typeof RenderSpoiler>) => {
    // eslint-disable-next-line solid/reactivity
    props.disabled = true;
    return RenderSpoiler(props);
  },
  a: (props: ComponentProps<typeof RenderAnchor>) => {
    // eslint-disable-next-line solid/reactivity
    props.disabled = true;
    return RenderAnchor(props);
  },

  strong: elements.strong,
  em: elements.emphasis,
  code: elements.code,
  del: elements.strikethrough,

  p: (props: { children: JSX.Element }) => <>{props.children}</>,
  h1: (props: { children: JSX.Element }) => <>{props.children}</>,
  h2: (props: { children: JSX.Element }) => <>{props.children}</>,
  h3: (props: { children: JSX.Element }) => <>{props.children}</>,
  h4: (props: { children: JSX.Element }) => <>{props.children}</>,
  h5: (props: { children: JSX.Element }) => <>{props.children}</>,
  h6: (props: { children: JSX.Element }) => <>{props.children}</>,
  li: (props: { children: JSX.Element }) => <>{props.children}</>,
  ul: (props: { children: JSX.Element }) => <>{props.children}</>,
  ol: (props: { children: JSX.Element }) => <>{props.children}</>,
  blockquote: (props: { children: JSX.Element }) => <>{props.children}</>,
  td: (props: { children: JSX.Element }) => <>{props.children}</>,
  th: (props: { children: JSX.Element }) => <>{props.children}</>,
  time: RenderTimestamp,
  timestamp: RenderTimestamp,
  pre: Null,
  table: Null,
  img: Null,
  video: Null,
  figure: Null,
  picture: Null,
  source: Null,
  audio: Null,
  script: Null,
  style: Null,
});
