import type { UserProfile as APIUserProfile } from "@murphy/api";

import type { Client } from "../Client.js";

import { File } from "./File.js";

/**
 * User Profile Class
 */
export class UserProfile {
  readonly content?: string;
  readonly banner?: File;
  readonly #canAnimate: boolean;

  /**
   * Construct Public Bot
   * @param client Client
   * @param data Data
   * @param canAnimate Whether the banner may move
   */
  constructor(client: Client, data: APIUserProfile, canAnimate: boolean) {
    this.#canAnimate = canAnimate;
    this.content = data.content!;
    this.banner = data.background
      ? new File(client, data.background)
      : undefined;
  }

  /**
   * URL to the user's banner
   */
  get bannerURL(): string | undefined {
    return this.banner?.createFileURL();
  }

  /**
   * URL to the user's banner, animated if they have Premium
   */
  get animatedBannerURL(): string | undefined {
    return this.banner?.createFileURL(this.#canAnimate);
  }
}
