import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import type { ServerTag, UserTag } from "@murphy/lib/serverTag";

import { Tooltip } from "../../floating";

import { TagIcon } from "./TagIcon";

/** Tag of a server, the way it looks next to a name */
export function TagChip(props: { tag: ServerTag; large?: boolean }) {
  return (
    <Chip large={props.large}>
      <TagIcon
        name={props.tag.icon}
        colour={props.tag.colour}
        size={props.large ? 20 : 13}
      />
      {props.tag.text}
    </Chip>
  );
}

/** Tag that somebody wears, pointing at it tells which server it is from */
export function WornTag(props: { tag: UserTag }) {
  const { t } = useLingui();
  const client = useClient();
  const server = () => client().servers.get(props.tag.server)?.name;

  return (
    <Tooltip
      placement="top"
      content={server() ? t`Tag of ${server()}` : t`Tag of a server`}
    >
      <TagChip tag={props.tag} />
    </Tooltip>
  );
}

const Chip = styled("span", {
  base: {
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    gap: "3px",
    height: "18px",
    paddingInline: "4px 5px",
    borderRadius: "5px",
    fontSize: "0.72rem",
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "0.01em",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-highest)",

    "& .tag-icon": { fill: "var(--tag)", flexShrink: 0 },
    "& [data-light]": { fill: "color-mix(in srgb, var(--tag) 55%, white)" },
    "& [data-dark]": { fill: "color-mix(in srgb, var(--tag) 70%, black)" },
    "& [data-hole]": { fill: "color-mix(in srgb, var(--tag) 25%, black)" },
    "& [data-stroke]": {
      fill: "none",
      stroke: "var(--tag)",
      strokeWidth: "2.2px",
      strokeLinecap: "round",
      strokeLinejoin: "round",
    },
    "& [data-stroke] [data-light]": {
      fill: "none",
      stroke: "color-mix(in srgb, var(--tag) 55%, white)",
      strokeWidth: "1.8px",
    },
  },
  variants: {
    large: {
      true: {
        height: "30px",
        gap: "6px",
        paddingInline: "8px 10px",
        borderRadius: "8px",
        fontSize: "1rem",
      },
    },
  },
});
