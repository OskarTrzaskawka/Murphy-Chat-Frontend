import type { UserLimits } from "@murphy/api";

import type { Client } from "./Client";
import type { Channel } from "./classes/Channel";

/** What everybody gets in a server with Murphy Premium */
export type SharedLimits = Pick<
  UserLimits,
  "message_length" | "message_attachments" | "video_resolution"
>;

export const sharedLimits = (client: Client): SharedLimits | undefined =>
  (
    client.configuration?.features.limits as unknown as
      { premium_server_members?: SharedLimits } | undefined
  )?.premium_server_members;

const pixels = ([width, height]: readonly number[]) => width * height;

/**
 * Limits in a channel, which are higher where the server has Premium
 */
export function limitsIn(
  limits: UserLimits,
  channel: Channel | undefined,
): UserLimits {
  const shared = channel?.server?.sharedLimits;
  if (!shared) return limits;

  return {
    ...limits,
    message_length: Math.max(limits.message_length, shared.message_length),
    message_attachments: Math.max(
      limits.message_attachments,
      shared.message_attachments,
    ),
    // zero means that there is no limit
    video_resolution:
      pixels(limits.video_resolution) &&
      pixels(limits.video_resolution) < pixels(shared.video_resolution)
        ? shared.video_resolution
        : limits.video_resolution,
  };
}
