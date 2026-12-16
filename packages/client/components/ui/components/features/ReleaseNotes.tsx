import { For } from "solid-js";

import { styled } from "styled-system/jsx";

import type { Release } from "@murphy/common/lib/changelog";
import { useTime } from "@murphy/i18n";

/**
 * What changed in one version
 */
export function ReleaseNotes(props: { release: Release }) {
  const dayjs = useTime();

  return (
    <Entry lang="en">
      <h3>{props.release.title}</h3>
      <small>
        {props.release.version} · {dayjs(props.release.date).format("LL")}
      </small>
      <ul>
        <For each={props.release.changes}>{(change) => <li>{change}</li>}</For>
      </ul>
    </Entry>
  );
}

const Entry = styled("article", {
  base: {
    paddingBlock: "8px 16px",

    "& h3": { margin: 0, fontSize: "1.15rem", fontWeight: 700 },
    "& small": {
      fontSize: "0.85rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& ul": {
      display: "grid",
      gap: "8px",
      margin: "14px 0 0",
      paddingInlineStart: "20px",
      listStyleType: "disc",
      lineHeight: 1.5,
    },
    "& li::marker": { color: "var(--md-sys-color-primary)" },
  },
});
