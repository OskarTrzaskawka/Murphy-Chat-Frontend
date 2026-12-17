import { type Accessor, createMemo } from "solid-js";

import { useLingui } from "@lingui/solid/macro";

import { useNavigate } from "@solidjs/router";

import {
  MAX_SELECTED,
  newestMessages,
} from "@murphy/app/interface/channels/text/selection";
import { useClient } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import type { Channel, ServerMember } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import type { SlashCommand } from "@murphy/ui/components/utils/autoComplete";

const RE_COMMAND = /^\/([a-z]+)(?:\s+([\s\S]*))?$/;
const RE_PERSON = /<@([0-9A-Z]{26})>/;

/**
 * Commands that people may use in a channel
 * @param insert Put text into the message box
 * @param openPicker Show GIFs or stickers
 */
export function useSlashCommands(
  channel: Accessor<Channel>,
  insert: (text: string) => void,
  openPicker: (tab: "gif" | "sticker") => void,
) {
  const { t } = useLingui();
  const client = useClient();
  const instance = useInstance();
  const navigate = useNavigate();
  const { openModal, showError } = useModals();

  /** Send a private message to the person that is mentioned first */
  async function message(text: string) {
    const id = RE_PERSON.exec(text)?.[1];
    const content = text.replace(RE_PERSON, "").trim();
    const user = id ? client().users.get(id) : undefined;
    if (!user) {
      return showError(new Error(t`Choose who should get it first.`));
    }
    try {
      const dm = await user.openDM();
      if (content) await dm.sendMessage(content);
      navigate(dm.path);
    } catch (error) {
      showError(error);
    }
  }

  /** Delete the newest messages, of everybody or of the person mentioned */
  async function clear(text: string) {
    const author = RE_PERSON.exec(text)?.[1];
    const count = Number(/\d+/.exec(text.replace(RE_PERSON, ""))?.[0]);
    if (!count || count > MAX_SELECTED) {
      return showError(new Error(t`Write a number from 1 to 100.`));
    }
    try {
      const ids = await newestMessages(channel(), count, author);
      if (!ids.length) {
        return showError(
          new Error(t`There are no messages from the last 7 days.`),
        );
      }
      openModal({ type: "delete_messages", channel: channel(), ids });
    } catch (error) {
      showError(error);
    }
  }

  /** Open a dialog about the person that is mentioned after a command */
  const about = (open: (member: ServerMember) => void) => (text: string) => {
    const id = RE_PERSON.exec(text)?.[1];
    const server = channel().server;
    const member =
      id && server
        ? client().serverMembers.getByKey({ server: server.id, user: id })
        : undefined;

    if (!member) {
      showError(
        new Error(t`Mention someone from this server, like /ban @name`),
      );
    } else if (!member.inferiorTo(server!.member!)) {
      showError(new Error(t`This person has the same or a higher role.`));
    } else {
      open(member);
    }
  };

  const commands = createMemo((): SlashCommand[] => {
    const here = channel();
    const server = here.server;
    const list: (SlashCommand | false | undefined)[] = [
      here.havePermission("SendEmbeds") && {
        name: "embed",
        description: t`Message with a colour, a title and pictures`,
        run: () => openModal({ type: "create_embed", channel: here }),
      },
      here.havePermission("SendEmbeds") && {
        name: "poll",
        description: t`Ask a question with answers to choose from`,
        run: (question) =>
          openModal({ type: "create_poll", channel: here, question }),
      },
      {
        name: "time",
        description: t`Time that everyone sees in their own time zone`,
        run: () => openModal({ type: "insert_time", onInsert: insert }),
      },
      !!instance.gifboxApiKey &&
        here.havePermission("SendEmbeds") && {
          name: "gif",
          description: t`Look for a GIF`,
          run: () => openPicker("gif"),
        },
      {
        name: "sticker",
        description: t`Send a sticker`,
        run: () => openPicker("sticker"),
      },
      {
        name: "msg",
        description: t`Send someone a private message`,
        needsPerson: true,
        run: (text) => void message(text),
      },
      {
        name: "status",
        description: t`Change your status`,
        run: () => openModal({ type: "custom_status", client: client() }),
      },
      server &&
        here.havePermission("InviteOthers") && {
          name: "invite",
          description: t`Create an invite to this server`,
          run: () => openModal({ type: "create_invite", channel: here }),
        },
      server?.member &&
        server.havePermission("ChangeNickname") && {
          name: "nick",
          description: t`Change your name on this server`,
          run: () =>
            openModal({ type: "server_identity", member: server.member! }),
        },
      server &&
        here.havePermission("ManageMessages") && {
          name: "clear",
          description: t`Delete many messages, like /clear 50 or /clear 20 @name`,
          needsText: true,
          run: (text) => void clear(text),
        },
      server?.havePermission("TimeoutMembers") && {
        name: "timeout",
        description: t`Mute someone for a while`,
        needsPerson: true,
        run: about((member) => openModal({ type: "timeout_member", member })),
      },
      server?.havePermission("KickMembers") && {
        name: "kick",
        description: t`Remove someone from this server`,
        needsPerson: true,
        run: about((member) => openModal({ type: "kick_member", member })),
      },
      server?.havePermission("BanMembers") && {
        name: "ban",
        description: t`Ban someone from this server`,
        needsPerson: true,
        run: about((member) => openModal({ type: "ban_member", member })),
      },
      {
        name: "me",
        description: t`Write what you are doing`,
        needsText: true,
        write: (text) => text && `*${text}*`,
      },
      {
        name: "spoiler",
        description: t`Text that is hidden until someone presses it`,
        needsText: true,
        write: (text) => text && `||${text}||`,
      },
      {
        name: "shrug",
        description: "¯\\_(ツ)_/¯",
        needsText: true,
        write: (text) => `${text} ¯\\\\\\_(ツ)\\_/¯`.trim(),
      },
      {
        name: "tableflip",
        description: "(╯°□°)╯︵ ┻━┻",
        needsText: true,
        write: (text) => `${text} (╯°□°)╯︵ ┻━┻`.trim(),
      },
      {
        name: "unflip",
        description: "┬─┬ノ( º _ ºノ)",
        needsText: true,
        write: (text) => `${text} ┬─┬ノ( º \\_ ºノ)`.trim(),
      },
    ];
    return list
      .filter((command) => !!command)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  /** Find the command that a message starts with, and what comes after it */
  function find(message: string) {
    const [, name, text] = RE_COMMAND.exec(message.trim()) ?? [];
    const command = commands().find((command) => command.name === name);
    return command && { command, text: text?.trim() ?? "" };
  }

  return { commands, find };
}
