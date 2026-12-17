import type { Setter } from "solid-js";
import { batch } from "solid-js";
import type { Client } from "../Client.js";
import { hydrate } from "../hydration/index.js";
import { handleEvent } from "./v1";
import { type ServerMessage } from "./v1Types";

/**
 * Apply a user event to the client
 */
export async function handleUserEvent(
  client: Client,
  event: ServerMessage,
  setReady: Setter<boolean>,
): Promise<void> {
  switch (event.type) {
    case "UserUpdate": {
      const user = client.users.getOrPartial(event.id);
      if (user) {
        const previousUser = {
          ...client.users.getUnderlyingObject(event.id),
        };

        const changes = hydrate("user", event.data, client, false);

        if (event.clear) {
          for (const remove of event.clear) {
            switch (remove) {
              case "Avatar":
                changes["avatar"] = undefined;
                break;
              case "StatusPresence":
                changes["status"] = {
                  ...(previousUser.status ?? {}),
                  ...(changes["status"] ?? {}),
                  presence: undefined,
                };
                break;
              case "StatusText":
                changes["status"] = {
                  ...(previousUser.status ?? {}),
                  ...(changes["status"] ?? {}),
                  text: undefined,
                };
                break;
              case "Pronouns":
                changes["pronouns"] = undefined;
                break;
              case "DisplayName":
                changes["displayName"] = undefined;
                break;
              case "Tag" as never:
                changes["tag"] = undefined;
                break;
              case "Look":
                changes["look"] = undefined;
                break;
            }
          }
        }

        client.users.updateUnderlyingObject(event.id, changes);
        client.emit("userUpdate", user, previousUser);
      }
      break;
    }
    case "UserRelationship": {
      // Live UserUpdate events are dropped for unknown users (see UserUpdate
      // below), so make sure this user exists in the cache before delegating.
      const user = client.users.getOrCreate(event.user._id, event.user);

      await handleEvent(
        client,
        {
          type: "UserUpdate",
          id: event.user._id,
          data: {
            relationship: event.user.relationship,
          },
        },
        setReady,
      );
      client.emit("userRelationshipUpdate", user);
      break;
    }
    case "UserPresence": {
      handleEvent(
        client,
        {
          type: "UserUpdate",
          id: event.id,
          data: {
            online: event.online,
          },
        },
        setReady,
      );
      break;
    }
    case "EntitlementsUpdate": {
      client.setEntitlements(event.entitlements);
      client.emit("entitlementsUpdate", event.entitlements);
      break;
    }
    case "UserSettingsUpdate": {
      client.emit("userSettingsUpdate", event.id, event.update);
      break;
    }
    case "UserPlatformWipe": {
      batch(() => {
        handleEvent(
          client,
          {
            type: "BulkMessageDelete",
            channel: "0",
            ids: client.messages
              .toList()
              .filter((message) => message.authorId === event.user_id)
              .map((message) => message.id),
          },
          setReady,
        );

        handleEvent(
          client,
          {
            type: "UserUpdate",
            id: event.user_id,
            data: {
              username: `Deleted User`,
              online: false,
              flags: event.flags,
              badges: 0,
              relationship: "None",
            },
            clear: ["Avatar", "StatusPresence", "StatusText"],
          },
          setReady,
        );
      });

      break;
    }
    case "UserSlowmodes": {
      for (const slowmode of event.slowmodes) {
        const channel = client.channels.getOrPartial(slowmode.channel_id);
        if (channel) {
          channel.setUserSlowmode(slowmode);
        }
      }
      client.emit("userSlowmodes");
      break;
    }
  }
}
