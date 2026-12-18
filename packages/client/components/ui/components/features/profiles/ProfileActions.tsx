import { Show, createResource } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { PublicBot, ServerMember, User, canWriteTo } from "@murphy/lib";
import { useNavigate } from "@solidjs/router";
import { styled } from "styled-system/jsx";

import { UserContextMenu } from "@murphy/app";
import { useClient } from "@murphy/client";
import { useModals } from "@murphy/modal";

import { Button, IconButton } from "../../design";
import { Symbol } from "../../utils";

/**
 * Actions shown on profile cards
 */
export function ProfileActions(props: {
  user: User;
  member?: ServerMember;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const client = useClient();
  const { openModal, showError } = useModals();

  const [publicBot] = createResource(
    () => props.user.bot && props.user.id,
    (id) =>
      client()
        .bots.fetchPublic(id)
        .then((b) => (b instanceof PublicBot ? b : new PublicBot(client(), b)))
        .catch(() => {}),
  );

  /**
   * Open direct message channel
   */
  function openDm() {
    props.user
      .openDM()
      .then((channel) => navigate(channel.path))
      .catch(showError);
    props.onClose();
  }

  /**
   * Open edit menu
   */
  function openEdit() {
    openModal(
      props.member
        ? { type: "server_identity", member: props.member }
        : { type: "settings", config: "user" },
    );
    if (!props.member) props.onClose();
  }

  return (
    <Actions>
      <Show when={props.user.relationship === "None" && !props.user.bot}>
        <Button onPress={() => void props.user.addFriend().catch(showError)}>
          <Trans>Add Friend</Trans>
        </Button>
      </Show>
      <Show when={props.user.relationship === "Incoming"}>
        <Button onPress={() => props.user.addFriend()}>
          <Trans>Accept friend request</Trans>
        </Button>
        <IconButton onPress={() => props.user.removeFriend()}>
          <Symbol fill>cancel</Symbol>
        </IconButton>
      </Show>
      <Show when={props.user.relationship === "Outgoing"}>
        <Button onPress={() => props.user.removeFriend()}>
          <Trans>Cancel friend request</Trans>
        </Button>
      </Show>
      <Show when={canWriteTo(props.user)}>
        <Button
          variant={props.user.relationship === "Friend" ? "filled" : "tonal"}
          onPress={openDm}
        >
          <Trans>Message</Trans>
        </Button>
      </Show>
      <Show when={publicBot()}>
        <Button
          onPress={() =>
            openModal({
              type: "add_bot",
              invite: publicBot()!,
            })
          }
        >
          <Trans>Add Bot</Trans>
        </Button>
      </Show>

      <Show
        when={
          props.member
            ? props.user.self
              ? props.member.server!.havePermission("ChangeNickname") ||
                props.member.server!.havePermission("ChangeAvatar")
              : (props.member.server!.havePermission("ManageNicknames") ||
                  props.member.server!.havePermission("RemoveAvatars")) &&
                props.member.inferiorTo(props.member!.server!.member!)
            : props.user.self
        }
      >
        <IconButton onPress={openEdit}>
          <Symbol size={16} fill>
            edit
          </Symbol>
        </IconButton>
      </Show>

      <IconButton
        use:floating={{
          contextMenu: () => (
            <UserContextMenu
              user={props.user}
              member={props.member}
              onClose={props.onClose}
            />
          ),
          contextMenuHandler: "click",
        }}
      >
        <Symbol>more_vert</Symbol>
      </IconButton>
    </Actions>
  );
}

const Actions = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    justifyContent: "flex-end",
  },
});
