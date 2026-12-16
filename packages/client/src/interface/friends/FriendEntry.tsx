import { Trans, useLingui } from "@lingui/solid/macro";
import { UserContextMenu } from "@murphy/app";
import type { User } from "@murphy/lib";
import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { useNavigate } from "@murphy/routing";
import {
  Avatar,
  Button,
  IconButton,
  OverflowingText,
  UserStatus,
} from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";
import { JSX, Show } from "solid-js";
import { styled } from "styled-system/jsx";

/**
 * One person with the actions that make sense for them
 */
export function Person(props: { user: User }) {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { openModal, showError } = useModals();

  const presence = () => {
    switch (props.user.presence) {
      case "Online":
        return t`Online`;
      case "Idle":
        return t`Idle`;
      case "Focus":
        return t`Focus`;
      case "Busy":
        return t`Do Not Disturb`;
      default:
        return t`Offline`;
    }
  };

  const detail = (): JSX.Element => {
    switch (props.user.relationship) {
      case "Incoming":
        return <Trans>Wants to be your friend</Trans>;
      case "Outgoing":
        return <Trans>Hasn't answered yet</Trans>;
      case "Blocked":
        return <Trans>Can't message you</Trans>;
      default:
        return (
          <Show
            when={props.user.online && props.user.status?.text}
            fallback={presence()}
          >
            {(text) => <TextWithEmoji content={text()} />}
          </Show>
        );
    }
  };

  const message = () =>
    props.user
      .openDM()
      .then((channel) => navigate(channel.path))
      .catch(showError);

  return (
    <Entry
      use:floating={{
        contextMenu: () => <UserContextMenu user={props.user} />,
      }}
    >
      <button
        type="button"
        onClick={() => openModal({ type: "user_profile", user: props.user })}
      >
        <Avatar
          size={42}
          src={props.user.animatedAvatarURL}
          holepunch={
            props.user.relationship === "Friend" ? "bottom-right" : "none"
          }
          overlay={
            <Show when={props.user.relationship === "Friend"}>
              <UserStatus.Graphic status={props.user.presence} />
            </Show>
          }
        />
        <span>
          <strong>{props.user.displayName}</strong>
          <OverflowingText>{detail()}</OverflowingText>
        </span>
      </button>
      <Show when={props.user.relationship === "Friend"}>
        <IconButton
          aria-label={t`Send a message`}
          onPress={message}
          use:floating={{
            tooltip: { placement: "top", content: t`Send a message` },
          }}
        >
          <Symbol>chat_bubble</Symbol>
        </IconButton>
      </Show>
      <Show when={props.user.relationship === "Incoming"}>
        <Button
          size="sm"
          onPress={() => props.user.addFriend().catch(showError)}
        >
          <Trans>Accept</Trans>
        </Button>
        <IconButton
          aria-label={t`Reject friend request`}
          onPress={() => props.user.removeFriend().catch(showError)}
        >
          <Symbol>close</Symbol>
        </IconButton>
      </Show>
      <Show when={props.user.relationship === "Outgoing"}>
        <Button
          size="sm"
          variant="tonal"
          onPress={() => props.user.removeFriend().catch(showError)}
        >
          <Trans>Cancel</Trans>
        </Button>
      </Show>
      <Show when={props.user.relationship === "Blocked"}>
        <Button
          size="sm"
          variant="tonal"
          onPress={() => props.user.unblockUser().catch(showError)}
        >
          <Trans>Unblock</Trans>
        </Button>
      </Show>
    </Entry>
  );
}

const Entry = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    height: "64px",
    marginBlockEnd: "4px",
    paddingInline: "10px",
    // long lists only lay out what is on screen
    contentVisibility: "auto",
    containIntrinsicSize: "auto 64px",
    borderRadius: "var(--borderRadius-lg)",

    _hover: { background: "var(--md-sys-color-surface-container)" },

    "& > button:first-child": {
      flexGrow: 1,
      minWidth: 0,
      display: "flex",
      alignItems: "center",
      gap: "13px",
      height: "100%",
      padding: 0,
      border: "none",
      font: "inherit",
      color: "inherit",
      textAlign: "start",
      cursor: "pointer",
      background: "transparent",

      "& > span": {
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        fontSize: "0.9rem",
        lineHeight: 1.35,
        color: "var(--md-sys-color-on-surface-variant)",
      },
      "& strong": {
        fontSize: "1.02rem",
        fontWeight: 700,
        color: "var(--md-sys-color-on-surface)",
      },
    },
  },
});
