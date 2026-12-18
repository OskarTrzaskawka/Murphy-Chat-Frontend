import type { Setter } from "solid-js";
import { batch } from "solid-js";
import type { Client } from "../Client.js";
import { VoiceParticipant } from "../classes/VoiceParticipant.js";
import { soundPlayed } from "../planned";
import { handleChannelEvent } from "./channelEvents";
import { handleMessageEvent } from "./messageEvents";
import { handleServerEvent } from "./serverEvents";
import { handleUserEvent } from "./userEvents";
import { type ServerMessage } from "./v1Types";
import { handleVoiceEvent } from "./voiceEvents";
export {
  type ProtocolV1,
  type UserSlowmodes,
  type UserVoiceState,
} from "./v1Types";

/**
 * Handle an event for the Client
 * @param client Client
 * @param event Event
 * @param setReady Signal state change
 */
export async function handleEvent(
  client: Client,
  event: ServerMessage,
  setReady: Setter<boolean>,
): Promise<void> {
  if (client.disposed) return;

  if (client.options.debug) {
    console.debug("[S->C]", event);
  }

  switch (event.type) {
    case "Bulk": {
      for (const item of event.v) {
        handleEvent(client, item, setReady);
      }
      break;
    }
    case "Ready": {
      batch(() => {
        if (event.users) {
          for (const user of event.users) {
            const u = client.users.getOrCreate(user._id, user);

            if (u.relationship === "User") {
              client.user = u;
            }
          }
        }

        if (event.servers) {
          for (const server of event.servers) {
            client.servers.getOrCreate(server._id, server);
          }
        }

        if (event.members) {
          for (const member of event.members) {
            client.serverMembers.getOrCreate(member._id, member);
          }
        }

        if (event.channels) {
          for (const channel of event.channels) {
            client.channels.getOrCreate(channel._id, channel);
          }
        }

        if (event.voice_states) {
          for (const state of event.voice_states) {
            const channel = client.channels.get(state.id);
            if (channel) {
              channel.voiceParticipants.clear();

              for (const participant of state.participants) {
                channel.voiceParticipants.set(
                  participant.id,
                  new VoiceParticipant(client, participant),
                );
              }
            }
          }
        }
        if (event.emojis) {
          for (const emoji of event.emojis) {
            client.emojis.getOrCreate(emoji._id, emoji);
          }
        }

        client.setEntitlements(event.entitlements ?? []);
      });

      client.emit("entitlementsUpdate", client.entitlements());

      if (client.options.syncUnreads) {
        await client.channelUnreads.sync();
      }

      setReady(true);
      client.emit("ready");

      if (event.policy_changes?.length) {
        client.emit("policyChanges", event.policy_changes, async () =>
          client.api.post("/policy/acknowledge"),
        );
      }

      break;
    }
    case "Message":
    case "MessageUpdate":
    case "MessageAppend":
    case "MessageDelete":
    case "BulkMessageDelete":
    case "MessageReact":
    case "MessageUnreact":
    case "MessageRemoveReaction":
      return handleMessageEvent(client, event);
    case "ChannelCreate":
    case "ChannelUpdate":
    case "ChannelDelete":
    case "ChannelGroupJoin":
    case "ChannelGroupLeave":
    case "ChannelStartTyping":
    case "ChannelStopTyping":
    case "ChannelAck":
      return handleChannelEvent(client, event, setReady);
    case "ServerCreate":
    case "ServerUpdate":
    case "ServerDelete":
    case "ServerRoleUpdate":
    case "ServerRoleRanksUpdate":
    case "ServerRoleDelete":
    case "ServerMemberJoin":
    case "ServerMemberUpdate":
    case "ServerMemberLeave":
    case "EmojiCreate":
    case "EmojiDelete":
      return handleServerEvent(client, event, setReady);
    case "Auth": {
      // TODO: implement DeleteSession and DeleteAllSessions
      break;
    }
    case "VoiceChannelJoin":
    case "VoiceChannelLeave":
    case "VoiceChannelMove":
    case "UserVoiceStateUpdate":
    case "UserMoveVoiceChannel":
      return handleVoiceEvent(client, event);
    case "UserUpdate":
    case "UserRelationship":
    case "UserPresence":
    case "EntitlementsUpdate":
    case "SoundPlayed" as never:
      return soundPlayed(event as never);
    case "UserSettingsUpdate":
    case "UserPlatformWipe":
    case "UserSlowmodes":
      return handleUserEvent(client, event, setReady);
  }
}
