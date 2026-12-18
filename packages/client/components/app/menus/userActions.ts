import { useClient } from "@murphy/client";
import { openInAdminPanel } from "@murphy/common/lib/brand";
import type { Channel, Message, ServerMember, User } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { useSmartParams } from "@murphy/routing";
import { useState } from "@murphy/state";
import { useNavigate } from "@solidjs/router";

/**
 * What can be done with a person, and who may do it
 */
export function useUserActions(props: {
  user: User;
  onClose?: () => void;
  channel?: Channel;
  member?: ServerMember;
  contextMessage?: Message;
  inVoice?: boolean;
  isScreenshare?: boolean;
}) {
  // TODO: if we take serverId instead, we could dynamically fetch server member here
  // same for the floating menu I guess?
  const state = useState();
  const client = useClient();
  const navigate = useNavigate();
  const { openModal, modals, showError } = useModals();

  // server context
  const params = useSmartParams();

  /**
   * Open direct message channel
   */
  function openDm() {
    props.user
      .openDM()
      .then((channel) => navigate(channel.path))
      .catch(showError);
    props.onClose?.();
  }

  /**
   * Delete channel
   */
  function closeDm() {
    openModal({
      type: "delete_channel",
      channel: props.channel!,
    });
  }

  /**
   * Whether the user's profile modal is already open
   */
  function isProfileOpen() {
    return !!modals.find(
      (m) =>
        m.props.type === "user_profile" &&
        m.props.user.id === props.user.id &&
        m.show,
    );
  }

  /**
   * Whether the member is in timeout
   */
  function isInTimeout(member: ServerMember): boolean {
    return !!member.timeout && member.timeout.getTime() > Date.now();
  }

  /**
   * Open user profile
   */
  function openProfile() {
    openModal({
      type: "user_profile",
      user: props.user,
    });
  }

  /**
   * Mention the user
   */
  function mention() {
    if (!state.draft._setNodeReplacement) return;
    state.draft._setNodeReplacement([props.user.toString()]);
  }

  /**
   * Edit server identity for user
   */
  function editIdentity() {
    openModal({
      type: "server_identity",
      member: props.member!,
    });
  }

  /**
   * Report the user
   */
  function reportUser() {
    openModal({
      type: "report_content",
      target: props.user!,
      client: client(),
      contextMessage: props.contextMessage,
    });
  }

  /**
   * Edit this user's roles
   */
  function editRoles() {
    openModal({
      type: "user_profile_roles",
      member: props.member!,
    });
  }

  /**
   * Timeout the member
   */
  function timeoutMember() {
    openModal({
      type: "timeout_member",
      member: props.member!,
    });
  }

  /**
   * Remove timeout from the member
   */
  function removeTimeout() {
    openModal({
      type: "remove_timeout",
      member: props.member!,
    });
  }

  /**
   * Kick the member
   */
  function kickMember() {
    openModal({
      type: "kick_member",
      member: props.member!,
    });
  }

  /**
   * Ban the member
   */
  function banMember() {
    openModal({
      type: "ban_member",
      member: props.member!,
    });
  }

  /**
   * Ban the user
   */
  function banUser() {
    openModal({
      type: "ban_non_member",
      user: props.user!,
      server: client().servers.get(params().serverId!)!,
    });
  }

  /**
   * Add friend
   */
  function addFriend() {
    props.user.addFriend();
  }

  /**
   * Remove friend
   */
  function removeFriend() {
    props.user.removeFriend();
  }

  /**
   * Block user
   */
  function blockUser() {
    props.user.blockUser();
  }

  /**
   * Unblock user
   */
  function unblockUser() {
    props.user.unblockUser();
  }

  /**
   * Open user in the admin panel
   */
  function openAdminPanel() {
    openInAdminPanel("user", props.user.id);
  }

  /**
   * Copy user id to clipboard
   */
  function copyId() {
    navigator.clipboard.writeText(props.user.id);
  }

  /**
   * Remove user from group
   */
  function removeMember() {
    openModal({
      type: "remove_member",
      user: props.user,
      group: props.channel!,
    });
  }

  /**
   * Transfer group ownership
   */
  function transferGroup() {
    openModal({
      type: "transfer_ownership",
      channel: props.channel!,
      user: props.user,
    });
  }

  /**
   * Whether the user can edit identity on this server
   */
  function canEditIdentity() {
    return (
      props.member &&
      (props.user.self
        ? props.member!.server!.havePermission("ChangeNickname") ||
          props.member!.server!.havePermission("ChangeAvatar")
        : (props.member!.server!.havePermission("ManageNicknames") ||
            props.member!.server!.havePermission("RemoveAvatars")) &&
          props.member!.inferiorTo(props.member!.server!.member!))
    );
  }

  /**
   * Whether the user can edit roles for this member
   */
  function canEditRoles() {
    return (
      props.member &&
      (props.member?.server?.hasOwnerPrivileges ||
        (props.member?.server?.havePermission("AssignRoles") &&
          props.member.inferiorTo(props.member.server.member!)))
    );
  }

  /**
   * Whether the user can timeout this member
   */
  function canTimeout() {
    return (
      !props.user.self &&
      props.member?.server?.havePermission("TimeoutMembers") &&
      props.member.inferiorTo(props.member.server.member!)
    );
  }

  /**
   * Whether the user can kick this member
   */
  function canKick() {
    return (
      !props.user.self &&
      props.member?.server?.havePermission("KickMembers") &&
      props.member.inferiorTo(props.member.server.member!)
    );
  }

  /**
   * Whether the user can ban this member
   */
  function canBan() {
    return (
      !props.user.self &&
      props.member?.server?.havePermission("BanMembers") &&
      props.member.inferiorTo(props.member.server.member!)
    );
  }

  /**
   * Whether the user can ban a non-member in the current server
   */
  function canBanNonMember() {
    return (
      !props.user.self &&
      props.member?.server?.havePermission("BanMembers") &&
      params().serverId &&
      !props.member
    );
  }

  /**
   * Whether the user can remove a member from the current group
   */
  function canRemoveMemberFromGroup() {
    return (
      props.channel?.type === "Group" &&
      !props.user.self &&
      props.channel.owner?.id !== props.user.id &&
      (props.channel.havePermission("ManageChannel") ||
        props.channel.owner?.self)
    );
  }

  /**
   * Whether the user can transfer ownership of the current group
   */
  function canTransferGroup() {
    return (
      props.channel?.type === "Group" &&
      props.channel.owner?.self &&
      !props.user.self
    );
  }

  return {
    state,
    openDm,
    closeDm,
    isProfileOpen,
    isInTimeout,
    openProfile,
    mention,
    editIdentity,
    reportUser,
    editRoles,
    timeoutMember,
    removeTimeout,
    kickMember,
    banMember,
    banUser,
    addFriend,
    removeFriend,
    blockUser,
    unblockUser,
    openAdminPanel,
    copyId,
    removeMember,
    transferGroup,
    canEditIdentity,
    canEditRoles,
    canTimeout,
    canKick,
    canBan,
    canBanNonMember,
    canRemoveMemberFromGroup,
    canTransferGroup,
  };
}
