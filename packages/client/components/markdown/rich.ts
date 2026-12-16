import dart from "highlight.js/lib/languages/dart";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import nginx from "highlight.js/lib/languages/nginx";
import powershell from "highlight.js/lib/languages/powershell";
import "katex/dist/katex.min.css";
import { common } from "lowlight";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import type { Plugin } from "unified";

/**
 * Formulas and coloured code
 */
export const rich: Plugin = function () {
  this.use(rehypeKatex, {
    maxSize: 10,
    maxExpand: 2,
    trust: false,
    strict: false,
    output: "html",
    errorColor: "var(--md-sys-color-error)",
  }).use(rehypeHighlight, {
    languages: { ...common, dart, dockerfile, nginx, powershell },
  });
};
