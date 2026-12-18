import { Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import type { Channel } from "@murphy/lib";
import { Markdown } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { Button, Header, main, Symbol } from "@murphy/ui";

import { ChannelHeader } from "../ChannelHeader";
import { ThreadList } from "./ThreadList";

/**
 * Channel where every conversation has its own title
 */
export function ForumChannel(props: { channel: Channel }) {
  const { openModal } = useModals();

  return (
    <>
      <Header placement="primary">
        <ChannelHeader channel={props.channel} />
      </Header>
      <div class={main()} use:scrollable={{ direction: "y" }}>
        <Page>
          <Top>
            <div>
              <h2>{props.channel.name}</h2>
              <Show when={props.channel.description}>
                {(text) => <Markdown content={text()} />}
              </Show>
            </div>
            <Show when={props.channel.havePermission("SendMessage")}>
              <Button
                onPress={() =>
                  openModal({ type: "start_thread", channel: props.channel })
                }
              >
                <Symbol>add</Symbol>
                <Trans>New post</Trans>
              </Button>
            </Show>
          </Top>
          <ThreadList channel={props.channel} />
        </Page>
      </div>
    </>
  );
}

const Page = styled("div", {
  base: {
    width: "100%",
    maxWidth: "820px",
    marginInline: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    padding: "88px 24px 40px",
    _phone: { padding: "80px 14px 32px" },
  },
});

const Top = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    "& > div": { flex: "1 1 260px", minWidth: 0 },
    "& h2": { fontSize: "1.5rem", fontWeight: 700, overflowWrap: "anywhere" },
  },
});
