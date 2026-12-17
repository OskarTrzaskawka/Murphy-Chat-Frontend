import { A } from "@solidjs/router";
import { styled } from "styled-system/jsx";

import type { DiscoverTexts } from "./texts";

/**
 * Switch between the lists of servers and bots
 */
export function DiscoverTabs(props: { texts: DiscoverTexts }) {
  return (
    <Tabs>
      <A href="/discover" end>
        {props.texts.tabServers}
      </A>
      <A href="/discover/bots">{props.texts.tabBots}</A>
    </Tabs>
  );
}

const Tabs = styled("nav", {
  base: {
    display: "flex",
    gap: "6px",
    marginBottom: "20px",

    "& a": {
      display: "inline-flex",
      alignItems: "center",
      minHeight: "40px",
      paddingInline: "18px",
      fontWeight: 700,
      color: "#ffd0c2",
      textDecoration: "none",
      borderRadius: "var(--borderRadius-full)",
      background: "#ffffff14",

      _hover: { color: "#fff1e8" },
      _focusVisible: { outline: "2px solid #ffd0c2", outlineOffset: "2px" },
      "&[aria-current=page]": { color: "#1a0c0a", background: "#ff6b5e" },
    },
  },
});
