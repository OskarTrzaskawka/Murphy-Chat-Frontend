import { For } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { BRAND } from "@murphy/common/lib/brand";
import { Symbol } from "@murphy/ui";

/**
 * What else comes from the people behind Murphy Chat
 */
export function OtherProjects() {
  const { t } = useLingui();

  const projects = () => [
    {
      icon: "smart_toy",
      name: "Murphy",
      text: t`A Discord bot with music, moderation, levels and more. Its Premium counts here too.`,
      link: BRAND.website,
      open: t`See the bot`,
    },
    {
      icon: "travel_explore",
      name: "Murphy Hub",
      text: t`Find Discord servers and bots, or show your own to others.`,
      link: BRAND.hubUrl,
      open: t`Open the hub`,
    },
  ];

  return (
    <Cards>
      <For each={projects()}>
        {(project) => (
          <a href={project.link} target="_blank" rel="noopener noreferrer">
            <Symbol size={32} fill>
              {project.icon}
            </Symbol>
            <strong>{project.name}</strong>
            <p>{project.text}</p>
            <span>
              {project.open}
              <Symbol size={18}>open_in_new</Symbol>
            </span>
          </a>
        )}
      </For>
      <small>
        <Trans>They open in your browser.</Trans>
      </small>
    </Cards>
  );
}

const Cards = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
    gap: "12px",

    "& a": {
      display: "flex",
      flexDirection: "column",
      gap: "6px",
      padding: "22px",
      color: "var(--md-sys-color-on-surface)",
      textDecoration: "none !important",
      borderRadius: "var(--borderRadius-xl)",
      border: "1px solid var(--md-sys-color-outline-variant)",
      background: "var(--md-sys-color-surface-container)",

      _hover: { borderColor: "var(--md-sys-color-primary)" },
      _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },
    },
    "& a > :first-child": { color: "var(--md-sys-color-primary)" },
    "& strong": { fontSize: "1.25rem", fontWeight: 800 },
    "& p": {
      margin: "0 0 10px",
      lineHeight: 1.5,
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& a > span:last-child": {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      marginTop: "auto",
      fontWeight: 700,
      color: "var(--md-sys-color-primary)",
    },
    "& small": {
      gridColumn: "1 / -1",
      paddingInline: "4px",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});
