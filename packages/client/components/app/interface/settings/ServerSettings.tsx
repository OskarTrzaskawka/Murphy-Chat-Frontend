import { Trans, useLingui } from "@lingui/solid/macro";
import { Server } from "@murphy/lib";

import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { ColouredText } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

import { SettingsConfiguration } from ".";
import { ChannelPermissionsEditor } from "./channel/permissions/ChannelPermissionsEditor";
import Overview from "./server/Overview";
import { AutomodPage } from "./server/automod/AutomodPage";
import { ListServerBans } from "./server/bans/ListBans";
import { EmojiList } from "./server/emojis/EmojiList";
import { ListServerInvites } from "./server/invites/ListServerInvites";
import { PublicList } from "./server/listing/PublicList";
import { ServerLog } from "./server/log/ServerLog";
import { ServerRoleEditor } from "./server/roles/ServerRoleEditor";
import { ServerRoleOverview } from "./server/roles/ServerRoleOverview";
import { SoundsPage } from "./server/sounds/SoundsPage";
import { ServerTagPage } from "./server/tag/ServerTagPage";
import { WelcomePage } from "./server/welcome/WelcomePage";
import { BackCard } from "./user/_AccountCard";

const Config: SettingsConfiguration<Server> = {
  /**
   * Page titles
   * @param key
   */
  title(ctx, key) {
    const { t } = useLingui();

    if (key.startsWith("roles/")) {
      if (key === "roles/default") return t`Everyone`;

      return ctx.context.roles.get(key.substring(6))?.name ?? "";
    }

    return ctx.entries
      .flatMap((category) => category.entries)
      .find((entry) => entry.id === key)?.title as string;
  },

  /**
   * Render the current server settings page
   */
  // we take care of the reactivity ourselves
  /* eslint-disable solid/components-return-once */
  render(props, server) {
    const id = props.page();

    if (!server.$exists) {
      useModals().pop();
      return null;
    }

    if (id?.startsWith("roles/")) {
      if (id === "roles/default") {
        return (
          <ChannelPermissionsEditor type="server_default" context={server} />
        );
      }

      return <ServerRoleEditor context={server} roleId={id.substring(6)} />;
    }

    switch (id) {
      case "overview":
        return <Overview server={server} />;
      case "emojis":
        return <EmojiList server={server} />;
      case "stickers":
        return <EmojiList server={server} sticker />;
      case "roles":
        return <ServerRoleOverview context={server} />;
      case "invites":
        return <ListServerInvites server={server} />;
      case "listing":
        return <PublicList server={server} />;
      case "tag":
        return <ServerTagPage server={server} />;
      case "sounds":
        return <SoundsPage server={server} />;
      case "automod":
        return <AutomodPage server={server} />;
      case "welcome":
        return <WelcomePage server={server} />;
      case "log":
        return <ServerLog server={server} />;
      case "bans":
        return <ListServerBans server={server} />;

      default:
        return null;
    }
  },
  /* eslint-enable solid/components-return-once */

  /**
   * Generate list of categories / entries for server settings
   * @returns List
   */
  list(server, onClose) {
    const { openModal, pop } = useModals();

    return {
      context: server,
      prepend: <BackCard onClose={onClose} />,
      entries: [
        {
          title: <TextWithEmoji content={server.name} />,
          entries: [
            {
              id: "overview",
              icon: <Symbol size={20}>info</Symbol>,
              title: <Trans>Overview</Trans>,
            },
            {
              hidden: !server.havePermission("ManageServer"),
              id: "listing",
              icon: <Symbol size={20}>travel_explore</Symbol>,
              title: <Trans>Public list</Trans>,
            },
            {
              hidden: !server.havePermission("ManageServer"),
              id: "tag",
              icon: <Symbol size={20}>sell</Symbol>,
              title: <Trans>Server tag</Trans>,
            },
            {
              hidden: !server.havePermission("ManageCustomisation"),
              id: "sounds",
              icon: <Symbol size={20}>music_note</Symbol>,
              title: <Trans>Sounds for calls</Trans>,
            },
            {
              hidden: !server.havePermission("ManageServer"),
              id: "welcome",
              icon: <Symbol size={20}>waving_hand</Symbol>,
              title: <Trans>Welcome screen and roles</Trans>,
            },
            {
              hidden: !server.havePermission("ManageServer"),
              id: "automod",
              icon: <Symbol size={20}>shield</Symbol>,
              title: <Trans>AutoMod</Trans>,
            },
            {
              hidden: !server.havePermission("ViewAuditLogs"),
              id: "log",
              icon: <Symbol size={20}>history</Symbol>,
              title: <Trans>Server log</Trans>,
              description: (
                <Trans>
                  Who did what, with deleted and edited messages. What was
                  written in a channel shows only to people who can read it.
                </Trans>
              ),
            },
          ],
        },
        {
          hidden: !server.havePermission("ManageCustomisation"),
          title: <Trans>Customisation</Trans>,
          entries: [
            {
              id: "emojis",
              icon: <Symbol size={20}>mood</Symbol>,
              title: <Trans>Emojis</Trans>,
            },
            {
              id: "stickers",
              icon: <Symbol size={20}>sticky_note_2</Symbol>,
              title: <Trans>Stickers</Trans>,
            },
          ],
        },
        {
          hidden:
            !server.havePermission("ManageServer") &&
            !server.havePermission("BanMembers"),
          title: <Trans>User Management</Trans>,
          entries: [
            {
              hidden: true,
              id: "members",
              icon: <Symbol size={20}>group</Symbol>,
              title: <Trans>Members</Trans>,
            },
            {
              hidden: !(
                server.havePermission("ManageRole") ||
                server.havePermission("ManagePermissions")
              ),
              id: "roles",
              icon: <Symbol size={20}>flag</Symbol>,
              title: <Trans>Roles</Trans>,
            },
            {
              hidden: !server.havePermission("ManageServer"),
              id: "invites",
              icon: <Symbol size={20}>link</Symbol>,
              title: <Trans>Invites</Trans>,
            },
            {
              hidden: !server.havePermission("BanMembers"),
              id: "bans",
              icon: <Symbol size={20}>gavel</Symbol>,
              title: <Trans>Bans</Trans>,
            },
          ],
        },
        {
          hidden: !server.hasOwnerPrivileges,
          entries: [
            {
              icon: (
                <Symbol size={20} color="var(--md-sys-color-error)">
                  delete
                </Symbol>
              ),
              title: (
                <ColouredText colour="var(--md-sys-color-error)">
                  <Trans>Delete Server</Trans>
                </ColouredText>
              ),
              /**
               * Handle server deletion request
               */
              onClick() {
                openModal({
                  type: "delete_server",
                  server,
                  onDelete: () => pop(),
                });
              },
            },
          ],
        },
      ],
    };
  },
};

export default Config;

export type ServerSettingsProps = {
  /**
   * Server
   */
  server: Server;
};
