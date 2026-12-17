import type { SAMPLES } from "./samples";

export type DocumentationBlock =
  | { text: string; link?: [address: string, label: string] }
  | { list: string[] }
  | { steps: string[] }
  | { table: string[][] }
  | { code: keyof typeof SAMPLES; label: string }
  | { permissions: true };

/** Documentation for people who build bots, in one language */
export type Documentation = {
  title: string;
  intro: string;
  contents: string;
  copy: string;
  copied: string;
  create: string;
  sections: { id: string; title: string; blocks: DocumentationBlock[] }[];
};
