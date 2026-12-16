import type { Client } from "../Client.js";
import { VoiceParticipant } from "../classes/VoiceParticipant.js";
import { type ServerMessage } from "./v1Types";

/**
 * Apply a voice event to the client
 */
export async function handleVoiceEvent(
  client: Client,
  event: ServerMessage,
): Promise<void> {
  switch (event.type) {
    case "VoiceChannelJoin": {
      const channel = client.channels.getOrPartial(event.id);
      if (channel) {
        channel.voiceParticipants.set(
          event.state.id,
          new VoiceParticipant(client, event.state),
        );
        // todo: event
      }
      break;
    }
    case "VoiceChannelLeave": {
      const channel = client.channels.getOrPartial(event.id);
      if (channel) {
        channel.voiceParticipants.delete(event.user);
        // todo: event
      }
      break;
    }
    case "VoiceChannelMove": {
      // todo
      break;
    }
    case "UserVoiceStateUpdate": {
      const channel = client.channels.getOrPartial(event.channel_id);
      if (channel) {
        channel.voiceParticipants.get(event.id)?.update(event.data);
        // todo: event
      }
      break;
    }
    case "UserMoveVoiceChannel": {
      // todo
      break;
    }
  }
}
