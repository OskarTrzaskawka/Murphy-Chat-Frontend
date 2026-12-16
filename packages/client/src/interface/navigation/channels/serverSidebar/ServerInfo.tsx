import { useLingui } from "@lingui/solid/macro";
import type { ServerFlags } from "@murphy/lib";
import { TextWithEmoji } from "@murphy/markdown";
import { IconButton, Row, Symbol, Tooltip } from "@murphy/ui";
import { BiRegularCheckCircle, BiSolidCheckCircle } from "solid-icons/bi";
import { Show } from "solid-js";
import { styled } from "styled-system/jsx";
import { type Props } from "../ServerSidebar";

/**
 * Server Information
 */
export function ServerInfo(
  props: Pick<Props, "server" | "openServerInfo" | "openServerSettings"> & {
    canManageServer: boolean;
  },
) {
  const { t } = useLingui();

  return (
    <Row align grow minWidth={0}>
      <ServerBadge flags={props.server.flags} />
      <Show when={props.server.hasPremium}>
        <Tooltip content={t`Premium server`} placement="top">
          <Symbol size={16}>workspace_premium</Symbol>
        </Tooltip>
      </Show>
      <ServerName onClick={props.openServerInfo}>
        <TextWithEmoji content={props.server.name} />
      </ServerName>
      <Show when={props.canManageServer}>
        <IconButton
          size="xs"
          width="narrow"
          variant={props.server.banner ? "_header" : "standard"}
          onPress={props.openServerSettings}
        >
          <Symbol size={24} fill>
            settings
          </Symbol>
        </IconButton>
      </Show>
    </Row>
  );
}

/**
 * Server name
 */
const ServerName = styled("a", {
  base: {
    flexGrow: 1,
    minWidth: 0,

    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
});

/**
 * Server badge
 */
function ServerBadge(props: { flags: ServerFlags }) {
  const { t } = useLingui();

  return (
    <Show when={props.flags}>
      <Tooltip
        content={props.flags === 1 ? t`Official Server` : t`Verified`}
        placement="top"
      >
        {props.flags === 1 ? (
          <BiSolidCheckCircle size={12} />
        ) : (
          <BiRegularCheckCircle size={12} />
        )}
      </Tooltip>
    </Show>
  );
}
