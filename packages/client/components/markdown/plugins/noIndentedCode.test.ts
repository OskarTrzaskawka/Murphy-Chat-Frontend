import remarkParse from "remark-parse";
import { unified } from "unified";
import { expect, test } from "vitest";

import { noIndentedCode } from "./noIndentedCode";

const kinds = (text: string) =>
  unified()
    .use(remarkParse)
    .use(noIndentedCode)
    .parse(text)
    .children.map((node) => node.type);

test("spaces in front of a sentence don't make it code", () => {
  expect(kinds("      this")).toEqual(["paragraph"]);
  expect(kinds("hi\n\n      this")).toEqual(["paragraph", "paragraph"]);
  expect(kinds("```\nthis\n```")).toEqual(["code"]);
});
