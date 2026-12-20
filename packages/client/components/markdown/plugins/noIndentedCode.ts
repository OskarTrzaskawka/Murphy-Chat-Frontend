import type { Plugin } from "unified";

/** Spaces in front of a sentence are only spaces, code goes between ``` */
export const noIndentedCode: Plugin = function () {
  const data = this.data() as { micromarkExtensions?: object[] };
  (data.micromarkExtensions ??= []).push({
    disable: { null: ["codeIndented"] },
  });
};
