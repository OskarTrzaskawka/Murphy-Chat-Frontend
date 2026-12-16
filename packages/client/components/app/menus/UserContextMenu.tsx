import { Trans } from "@lingui/solid/macro";
import { BRAND } from "@murphy/common/lib/brand";
import type { Channel, Message, ServerMember, User } from "@murphy/lib";
import { Slider, Symbol, Text } from "@murphy/ui";
import { type JSX, Match, Show, Switch } from "solid-js";
import { styled } from "styled-system/jsx";

import {
  ContextMenu,
  ContextMenuButton,
  ContextMenuDivider,
} from "./ContextMenu";
import { NotificationContextMenu } from "./shared/NotificationContextMenu";
import { useUserActions } from "./userActions";

/**
 * Context menu for users
 */
export function UserContextMenu(props: {
  user: User;
  onClose?: () => void;
  channel?: Channel;
  member?: ServerMember;
  contextMessage?: Message;
  inVoice?: boolean;
  isScreenshare?: boolean;
}) {
  const {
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
  } = useUserActions(props);

  return (
    <ContextMenu class="UserContextMenu">
      {/* Voice controls */}
      <Show when={props.inVoice && !props.user.self && !props.isScreenshare}>
        <ContextMenuButton
          onpointerdown={(e) => e.stopImmediatePropagation()}
          onClick={(e) => e.stopImmediatePropagation()}
        >
          <Text class="label">
            <Trans>Volume</Trans>
          </Text>
          <Slider
            min={0}
            max={3}
            step={0.1}
            value={state.voice.getUserVolume(props.user.id)}
            onInput={(event) =>
              state.voice.setUserVolume(
                props.user.id,
                event.currentTarget.value,
              )
            }
            labelFormatter={(label) => (label * 100).toFixed(0) + "%"}
          />
        </ContextMenuButton>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16} fill={state.voice.getUserMuted(props.user.id)}>
                mic_off
              </Symbol>
            </IconSlot>
          }
          onClick={() =>
            state.voice.setUserMuted(
              props.user.id,
              !state.voice.getUserMuted(props.user.id),
            )
          }
          actionIcon={
            <IconSlot>
              <Show
                when={state.voice.getUserMuted(props.user.id)}
                fallback={<Symbol size={16}>check_box_outline_blank</Symbol>}
              >
                <Symbol size={16}>check_box</Symbol>
              </Show>
            </IconSlot>
          }
        >
          <Trans>Mute</Trans>
        </ContextMenuButton>
        <ContextMenuDivider />
      </Show>
      <Show when={props.isScreenshare && !props.user.self}>
        <ContextMenuButton
          onpointerdown={(e) => e.stopImmediatePropagation()}
          onClick={(e) => e.stopImmediatePropagation()}
        >
          <Text class="label">
            <Trans>Screen Share Volume</Trans>
          </Text>
          <Slider
            min={0}
            max={3}
            step={0.1}
            value={state.voice.getScreenShareVolume(props.user.id)}
            onInput={(event) =>
              state.voice.setScreenShareVolume(
                props.user.id,
                event.currentTarget.value,
              )
            }
            labelFormatter={(label) => (label * 100).toFixed(0) + "%"}
          />
        </ContextMenuButton>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol
                size={16}
                fill={state.voice.getScreenShareMuted(props.user.id)}
              >
                mic_off
              </Symbol>
            </IconSlot>
          }
          onClick={() =>
            state.voice.setScreenShareMuted(
              props.user.id,
              !state.voice.getScreenShareMuted(props.user.id),
            )
          }
          actionIcon={
            <IconSlot>
              <Show
                when={state.voice.getScreenShareMuted(props.user.id)}
                fallback={<Symbol size={16}>check_box_outline_blank</Symbol>}
              >
                <Symbol size={16}>check_box</Symbol>
              </Show>
            </IconSlot>
          }
        >
          <Trans>Mute Screen Share</Trans>
        </ContextMenuButton>

        <ContextMenuDivider />
      </Show>

      {/* Quick actions: Profile, Message, Mention */}
      <Show when={!isProfileOpen()}>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>account_circle</Symbol>
            </IconSlot>
          }
          onClick={openProfile}
        >
          <Trans>Profile</Trans>
        </ContextMenuButton>
      </Show>
      <Show when={props.user.relationship === "Friend" || props.user.bot}>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>chat</Symbol>
            </IconSlot>
          }
          onClick={openDm}
        >
          <Trans>Message</Trans>
        </ContextMenuButton>
      </Show>
      <Show when={props.channel?.type === "TextChannel"}>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>alternate_email</Symbol>
            </IconSlot>
          }
          onClick={mention}
        >
          <Trans>Mention</Trans>
        </ContextMenuButton>
      </Show>

      {/* DM-specific section */}
      <Show when={props.channel?.type === "DirectMessage"}>
        <ContextMenuDivider />
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>close</Symbol>
            </IconSlot>
          }
          onClick={closeDm}
          destructive
        >
          <Trans>Close chat</Trans>
        </ContextMenuButton>
        <NotificationContextMenu channel={props.channel!} />
      </Show>

      {/* Server identity and roles */}
      <Show when={canEditIdentity() || canEditRoles()}>
        <ContextMenuDivider />
        <Show when={canEditIdentity()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>face</Symbol>
              </IconSlot>
            }
            onClick={editIdentity}
          >
            <Switch fallback={<Trans>Edit identity</Trans>}>
              <Match when={props.user.self}>
                <Trans>Edit your identity</Trans>
              </Match>
            </Switch>
          </ContextMenuButton>
        </Show>
        <Show when={canEditRoles()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>assignment_ind</Symbol>
              </IconSlot>
            }
            onClick={editRoles}
          >
            <Trans>Edit roles</Trans>
          </ContextMenuButton>
        </Show>
      </Show>

      {/* Social: friend requests */}
      <Show
        when={
          !props.user.self &&
          !props.user.bot &&
          (props.user.relationship === "None" ||
            props.user.relationship === "Incoming" ||
            props.user.relationship === "Outgoing")
        }
      >
        <ContextMenuDivider />
        <Show when={props.user.relationship === "None"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_add_alt</Symbol>
              </IconSlot>
            }
            onClick={addFriend}
          >
            <Trans>Add friend</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={props.user.relationship === "Incoming"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_add_alt</Symbol>
              </IconSlot>
            }
            onClick={addFriend}
          >
            <Trans>Accept friend request</Trans>
          </ContextMenuButton>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>cancel</Symbol>
              </IconSlot>
            }
            onClick={removeFriend}
            destructive
          >
            <Trans>Reject friend request</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={props.user.relationship === "Outgoing"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>cancel</Symbol>
              </IconSlot>
            }
            onClick={removeFriend}
            destructive
          >
            <Trans>Cancel friend request</Trans>
          </ContextMenuButton>
        </Show>
      </Show>

      {/* Moderation: kick, ban */}
      {/** TODO: #287 timeout users */}
      <Show
        when={
          canRemoveMemberFromGroup() ||
          (props.member && (canTimeout() || canKick() || canBan()))
        }
      >
        <ContextMenuDivider />
        <Show when={canRemoveMemberFromGroup()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_remove</Symbol>
              </IconSlot>
            }
            onClick={removeMember}
            destructive
          >
            <Trans>Remove Member</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canTransferGroup()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_add_alt</Symbol>
              </IconSlot>
            }
            onClick={transferGroup}
            destructive
          >
            <Trans>Transfer Ownership</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canTimeout() && !isInTimeout(props.member!)}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>timer</Symbol>
              </IconSlot>
            }
            onClick={timeoutMember}
            destructive
          >
            <Trans>Timeout Member</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canTimeout() && isInTimeout(props.member!)}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>timer_off</Symbol>
              </IconSlot>
            }
            onClick={removeTimeout}
            destructive
          >
            <Trans>Remove Timeout</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canKick()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_remove</Symbol>
              </IconSlot>
            }
            onClick={kickMember}
            destructive
          >
            <Trans>Kick member</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={canBan()}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>do_not_disturb_on</Symbol>
              </IconSlot>
            }
            onClick={banMember}
            destructive
          >
            <Trans>Ban member</Trans>
          </ContextMenuButton>
        </Show>
      </Show>
      <Show when={canBanNonMember()}>
        <ContextMenuDivider />
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>do_not_disturb_on</Symbol>
            </IconSlot>
          }
          onClick={banUser}
          destructive
        >
          <Trans>Ban user</Trans>
        </ContextMenuButton>
      </Show>

      {/* Safety: remove friend, block, report */}
      <Show when={!props.user.self}>
        <ContextMenuDivider />
        <Show when={props.user.relationship === "Friend"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>person_remove</Symbol>
              </IconSlot>
            }
            onClick={removeFriend}
            destructive
          >
            <Trans>Remove friend</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={props.user.relationship !== "Blocked"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>block</Symbol>
              </IconSlot>
            }
            onClick={blockUser}
            destructive
          >
            <Trans>Block user</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={props.user.relationship === "Blocked"}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>add_circle_outline</Symbol>
              </IconSlot>
            }
            onClick={unblockUser}
          >
            <Trans>Unblock user</Trans>
          </ContextMenuButton>
        </Show>
        <Show when={!props.user.privileged}>
          <ContextMenuButton
            icon={
              <IconSlot>
                <Symbol size={16}>report</Symbol>
              </IconSlot>
            }
            onClick={reportUser}
            destructive
          >
            <Trans>Report user</Trans>
          </ContextMenuButton>
        </Show>
      </Show>

      {/* Developer tools */}
      <Show
        when={
          (BRAND.adminPanelUrl &&
            state.settings.getValue("advanced:admin_panel")) ||
          state.settings.getValue("advanced:copy_id")
        }
      >
        <ContextMenuDivider />
      </Show>
      <Show
        when={
          BRAND.adminPanelUrl && state.settings.getValue("advanced:admin_panel")
        }
      >
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>admin_panel_settings</Symbol>
            </IconSlot>
          }
          onClick={openAdminPanel}
        >
          <Trans>Admin Panel</Trans>
        </ContextMenuButton>
      </Show>
      <Show when={state.settings.getValue("advanced:copy_id")}>
        <ContextMenuButton
          icon={
            <IconSlot>
              <Symbol size={16}>badge</Symbol>
            </IconSlot>
          }
          onClick={copyId}
        >
          <Trans>Copy user ID</Trans>
        </ContextMenuButton>
      </Show>
    </ContextMenu>
  );
}

/**
 * Provide floating user menus on this element
 * @param user User
 * @param member Server Member
 * @param contextMessage Message
 * @param contextGroup Group
 */
export function floatingUserMenus(
  user: User,
  member?: ServerMember,
  bot?: { owner: string },
  contextMessage?: Message,
  contextGroup?: Channel,
): JSX.Directives["floating"] & object {
  return {
    userCard: {
      user,
      member,
      bot,
      // we could use message to display masquerade info in user card
    },
    /**
     * Build user context menu
     */
    contextMenu() {
      return (
        <UserContextMenu
          user={user}
          member={member}
          contextMessage={contextMessage}
          channel={contextMessage?.channel ?? contextGroup}
        />
      );
    },
  };
}

export function floatingUserMenusFromMessage(message: Message) {
  return message.author
    ? floatingUserMenus(
        message.author!,
        message.member,
        message.author!.bot,
        message,
      )
    : {}; // TODO: webhook menu
}

const IconSlot = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "16px",
    height: "16px",
    flexShrink: 0,
  },
});
