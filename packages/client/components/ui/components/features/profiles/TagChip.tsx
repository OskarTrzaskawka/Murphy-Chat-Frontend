import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import {
  type ServerTag,
  type UserTag,
  fetchTagInvite,
} from "@murphy/lib/serverTag";
import { useModals } from "@murphy/modal";
import { useNavigate } from "@murphy/routing";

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

/**
 * Tag that somebody wears. A click opens the server, or lets people join it if
 * the server wants that.
 */
export function WornTag(props: { tag: UserTag }) {
  const { t } = useLingui();
  const client = useClient();
  const navigate = useNavigate();
  const { openModal, showError } = useModals();
  const server = () => client().servers.get(props.tag.server);

  async function open(event: Event) {
    // the name behind it opens the profile
    event.stopPropagation();
    if (server()) return navigate(server()!.path);
    if (!props.tag.open) return;
    try {
      const invite = await fetchTagInvite(client(), props.tag);
      openModal({ type: "invite", invite });
    } catch (error) {
      showError(error);
    }
  }

  const hint = () =>
    server()?.name ??
    (props.tag.open
      ? t`See the server with this tag`
      : t`Tag of a private server`);

  return (
    <Tooltip placement="top" content={hint()}>
      <Open
        type="button"
        aria-label={`${props.tag.text}, ${hint()}`}
        data-closed={(!server() && !props.tag.open) || undefined}
        on:click={open}
      >
        <TagChip tag={props.tag} />
      </Open>
    </Tooltip>
  );
}

const Open = styled("button", {
  base: {
    display: "inline-flex",
    padding: 0,
    border: "none",
    background: "transparent",
    borderRadius: "5px",
    cursor: "pointer",
    verticalAlign: "middle",

    _hover: { filter: "brightness(1.2)" },
    "&[data-closed]": { cursor: "default", filter: "none" },
  },
});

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
