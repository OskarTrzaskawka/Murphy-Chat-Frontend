import {
  Channel,
  Client,
  Emoji,
  Message,
  Server,
  ServerMember,
  ServerRole,
  User,
} from "@murphy/lib";
import { hasPremium } from "@murphy/lib/premium";
import { Accessor, createMemo } from "solid-js";

/** Something to do from the message box, by typing its name after a slash */
export interface SlashCommand {
  name: string;
  description: string;
  /** Wait for something to be written after the name */
  needsText?: boolean;
  /** Offer the people here once the name is written */
  needsPerson?: boolean;
  /** Do something with what is written after the name */
  run?: (text: string) => void;
  /** Or turn it into the message that is sent */
  write?: (text: string) => string;
}

export interface AutoCompleteSearchSpace {
  commands?: SlashCommand[];
  users?: User[];
  members?: ServerMember[];
  channels?: Channel[];
  roles?: ServerRole[];
  emojis?: Emoji[];
}

function generateSearchSpaceFrom(
  object: Client | Server | Channel | Message,
  client: Client,
): AutoCompleteSearchSpace {
  if (object instanceof Message) {
    if (object.channel) return generateSearchSpaceFrom(object.channel, client);
  } else if (object instanceof Channel) {
    if (object.server) {
      return {
        ...generateSearchSpaceFrom(object.server, client),
        // without the permission or Premium only this server's emoji can be used
        emojis:
          object.havePermission("UseExternalEmojis") && hasPremium(client)
            ? undefined
            : object.server.emojis,
      };
    }
    if (object.type === "Group" || object.type === "DirectMessage") {
      return {
        users: object.recipients,
        emojis: hasPremium(client) ? undefined : [],
      };
    }
  } else if (object instanceof Server) {
    return {
      members: client.serverMembers.filter(
        (member) => member.id.server === object.id,
      ),
      channels: object.channels,
      roles: [...object.roles.values()],
    };
  }

  return {};
}

export function useSearchSpace(
  object: Accessor<Client | Server | Channel | Message>,
  client: Accessor<Client>,
): Accessor<AutoCompleteSearchSpace> {
  const memoised = createMemo(() =>
    generateSearchSpaceFrom(object(), client()),
  );

  return memoised;
}
