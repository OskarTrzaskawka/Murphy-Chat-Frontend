import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { createSignal } from "solid-js";
import { unified } from "unified";
import { remarkChannels } from "./plugins/channels";
import { customEmojiHandler, remarkCustomEmoji } from "./plugins/customEmoji";
import { remarkHtmlToText } from "./plugins/htmlToText";
import { mentionHandler, remarkMentions } from "./plugins/mentions";
import { noIndentedCode } from "./plugins/noIndentedCode";
import { remarkLinkify } from "./plugins/remarkLinkify";
import { remarkSpoiler, spoilerHandler } from "./plugins/spoiler";
import { remarkTimestamps, timestampHandler } from "./plugins/timestamps";
import {
  remarkUnicodeEmoji,
  unicodeEmojiHandler,
} from "./plugins/unicodeEmoji";
import { remarkInsertBreaks } from "./sanitise";

/**
 * Unified Markdown renderer
 */
const unifiedPipeline = unified()
  .use(remarkParse)
  .use(noIndentedCode)
  .use(remarkBreaks)
  .use(remarkGfm)
  .use(remarkMath, {
    // TODO: fork for \[\] support
    singleDollarTextMath: false,
  });

const HTML_UNIFIED_PLUGINS = [
  remarkMentions,
  remarkTimestamps,
  remarkChannels,
  remarkUnicodeEmoji,
  remarkCustomEmoji,
  remarkSpoiler,
  remarkLinkify,
  remarkHtmlToText,
];

export const htmlPipeline = HTML_UNIFIED_PLUGINS.reduce(
  (pipeline, plugin) => pipeline.use(plugin) as never,
  unifiedPipeline,
)
  // @ts-expect-error non-standard elements not recognised by typing
  .use(remarkRehype, {
    handlers: {
      unicodeEmoji: unicodeEmojiHandler,
      customEmoji: customEmojiHandler,
      mention: mentionHandler,
      timestamp: timestampHandler,
      spoiler: spoilerHandler,
    },
  })
  .use(remarkInsertBreaks);

/**
 * Formulas and code colours need large libraries, most messages need neither.
 * Until they arrive, such messages are shown without them.
 */
export const [richPipeline, setRichPipeline] =
  createSignal<typeof htmlPipeline>();
export const NEEDS_RICH = /\$\$|```|~~~/;
let loading: Promise<void> | undefined;

export function loadRichPipeline() {
  loading ??= import("./rich")
    .then(({ rich }) => {
      setRichPipeline(() => htmlPipeline().use(rich) as never);
    })
    .catch(() => {
      loading = undefined;
    });
}

export const replyPipeline = unified()
  .use(remarkParse)
  .use(noIndentedCode)
  .use(remarkBreaks)
  .use(remarkGfm)
  .use(remarkMentions)
  .use(remarkUnicodeEmoji)
  .use(remarkCustomEmoji)
  .use(remarkSpoiler)
  .use(remarkLinkify)
  // @ts-expect-error non-standard elements not recognized by typing
  .use(remarkRehype, {
    handlers: {
      unicodeEmoji: unicodeEmojiHandler,
      customEmoji: customEmojiHandler,
      mention: mentionHandler,
      spoiler: spoilerHandler,
    },
  })
  .use(remarkInsertBreaks);
