import type { Client } from "@murphy/lib";

import CONFIGURATION from "./env";

export type PremiumPlan = {
  id: string;
  label: string;
  priceCents: number;
  currency: string;
};

export type PremiumStatus = {
  /** Connected Discord account */
  linked: { name: string } | null;
  /** Plan bought for the Murphy bot */
  plan: string | null;
  expiresAt: number | null;
  plans?: PremiumPlan[];
};

/**
 * Client for the Premium bridge, which runs on the chat's own address
 */
export class PremiumApi {
  readonly #client: Client;

  constructor(client: Client) {
    this.#client = client;
  }

  async #request<T>(method: string, path: string): Promise<T> {
    const [header, token] = this.#client.authenticationHeader;
    const response = await fetch(CONFIGURATION.PREMIUM_URL + path, {
      method,
      headers: { [header]: token },
      // the bridge ties a connection attempt to this browser with a cookie
      credentials: "include",
    });
    if (!response.ok) throw new Error(`Premium bridge: ${response.status}`);
    return response.json();
  }

  status = () => this.#request<PremiumStatus>("GET", "/status");
  sync = () => this.#request<PremiumStatus>("POST", "/sync");
  disconnect = () => this.#request<PremiumStatus>("DELETE", "/link");
  connect = () => this.#request<{ url: string }>("POST", "/link");
}
