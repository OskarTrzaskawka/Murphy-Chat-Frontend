import type { Client } from "./Client";

/**
 * Entitlement that stands for Murphy Premium. The backend accepts it from the
 * services listed under `api.entitlements.issuers`.
 */
export const PREMIUM_KEY = "01M4RAYY7V89HXNNNJNN7003CE";

/**
 * Murphy Premium of the logged in user, if they have it right now
 */
export const activePremium = (client: Client) =>
  client
    .entitlements()
    .find(
      (entitlement) =>
        entitlement.key === PREMIUM_KEY &&
        +new Date(entitlement.expires_at) > Date.now(),
    );

export const hasPremium = (client: Client) => Boolean(activePremium(client));
