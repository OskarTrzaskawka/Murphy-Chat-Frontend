import { Plural, Trans } from "@lingui/solid/macro";
import { Channel, User } from "@murphy/lib";
import { TextWithEmoji } from "@murphy/markdown";
import { Avatar, OverflowingText, UserStatus } from "@murphy/ui";
import { JSX, Match, Show, Switch } from "solid-js";
import { styled } from "styled-system/jsx";

/** Channel name, with the server it belongs to */
export const channelLabel = (channel: Channel) =>
  channel.server
    ? `${channel.server.name} · ${channel.name}`
    : (channel.recipient?.displayName ?? channel.displayName ?? "");

export function ChannelRow(props: { channel: Channel }) {
  const mentions = () => props.channel.mentions?.size ?? 0;

  return (
    <RowLink href={props.channel.path}>
      <Avatar
        size={38}
        src={props.channel.server?.iconURL ?? props.channel.iconURL}
        fallback={channelLabel(props.channel)}
      />
      <RowText>
        <OverflowingText>
          <strong>
            <TextWithEmoji content={channelLabel(props.channel)} />
          </strong>
        </OverflowingText>
        <small>
          <Switch fallback={<Trans>New messages</Trans>}>
            <Match when={mentions()}>
              <Plural value={mentions()} one="# mention" other="# mentions" />
            </Match>
          </Switch>
        </small>
      </RowText>
      <Show when={mentions()}>
        <Badge>{mentions()}</Badge>
      </Show>
    </RowLink>
  );
}

export function UserRow(props: {
  user: User;
  detail?: JSX.Element;
  action?: JSX.Element;
  onClick?: () => void;
}) {
  const contents = () => (
    <>
      <Avatar
        size={38}
        src={props.user.avatarURL}
        holepunch="bottom-right"
        overlay={<UserStatus.Graphic status={props.user.presence} />}
      />
      <RowText>
        <OverflowingText>
          <strong>{props.user.displayName}</strong>
        </OverflowingText>
        <Show when={props.detail}>
          <small>
            <OverflowingText>{props.detail}</OverflowingText>
          </small>
        </Show>
      </RowText>
      {props.action}
    </>
  );

  return (
    <Show when={props.onClick} fallback={<RowBase>{contents()}</RowBase>}>
      <RowButton type="button" onClick={() => props.onClick!()}>
        {contents()}
      </RowButton>
    </Show>
  );
}

const rowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  width: "100%",
  minWidth: 0,
  padding: "8px",
  borderRadius: "var(--borderRadius-md)",
  color: "inherit",
  font: "inherit",
  textAlign: "start",
  textDecoration: "none",
  background: "transparent",
  border: "none",
} as const;

const interactive = {
  cursor: "pointer",
  _hover: {
    background: "var(--md-sys-color-surface-container-highest)",
  },
  _focusVisible: {
    outline: "2px solid var(--md-sys-color-primary)",
  },
} as const;

const RowBase = styled("div", { base: rowStyle });
const RowLink = styled("a", { base: { ...rowStyle, ...interactive } });
const RowButton = styled("button", { base: { ...rowStyle, ...interactive } });

const RowText = styled("div", {
  base: {
    flexGrow: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",

    "& small": {
      color: "var(--md-sys-color-on-surface-variant)",
      fontSize: "0.85rem",
    },
  },
});

const Badge = styled("span", {
  base: {
    flexShrink: 0,
    minWidth: "22px",
    paddingInline: "6px",
    lineHeight: "22px",
    textAlign: "center",
    fontSize: "0.8rem",
    fontWeight: 800,
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-primary)",
    background: "var(--md-sys-color-primary)",
  },
});
