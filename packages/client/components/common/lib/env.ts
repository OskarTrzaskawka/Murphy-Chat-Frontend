import { BRAND } from "./brand";

/** Instance discovery file format */
export interface AppConfig {
  api: string;
}

/**
 * Fetch env var by name, optionally only when in dev mode.
 * Also prevents compiler from optimizing out injected strings in Docker
 */
const getEnv = (name: string, devOnly?: boolean) =>
  !devOnly || import.meta.env.DEV
    ? (import.meta.env[name] as string)
    : undefined;

const DEFAULT_HOST =
  getEnv("VITE_DEV_HOST", true) || getEnv("VITE_HOST") || BRAND.host;

const DEFAULT_API_URL =
  getEnv("VITE_DEV_API_URL", true) ||
  getEnv("VITE_API_URL") ||
  `https://${DEFAULT_HOST}/api`;

export default {
  /** Default instance (without the protocol) */
  DEFAULT_HOST,
  /** API URL of default instance */
  DEFAULT_API_URL,
  /** WS server override for development */
  DEV_WS_URL: getEnv("VITE_DEV_WS_URL"),
  /** Media server override for development */
  DEV_MEDIA_URL: getEnv("VITE_DEV_MEDIA_URL"),
  /** Proxy server override for development */
  DEV_PROXY_URL: getEnv("VITE_DEV_PROXY_URL"),
  /** Gifbox server origin override for development */
  DEV_GIFBOX_URL: getEnv("VITE_DEV_GIFBOX_URL"),
  /**
   * Gifbox API key. The GIF picker is hidden unless this is set.
   */
  GIFBOX_API_KEY: getEnv("VITE_GIFBOX_API_KEY"),
  /** Service that connects Murphy Premium with this account */
  PREMIUM_URL: getEnv("VITE_PREMIUM_URL") || `https://${DEFAULT_HOST}/premium`,
  /**
   * RNNoise worklet CDN host location. Defaults to blank, which uses the url provided by the livekit-rnnoise-processor package.
   */
  RNNOISE_WORKLET_CDN_URL: getEnv("VITE_RNNOISE_WORKLET_CDN_URL"),
  /**
   * Session ID to set during development.
   */
  DEVELOPMENT_SESSION_ID: getEnv("VITE_SESSION_ID", true),
  /**
   * Token to set during development.
   */
  DEVELOPMENT_TOKEN: getEnv("VITE_TOKEN", true),
  /**
   * User ID to set during development.
   */
  DEVELOPMENT_USER_ID: getEnv("VITE_USER_ID", true),
};
