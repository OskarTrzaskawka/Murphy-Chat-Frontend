/**
 * Everything that identifies this product, in one place.
 *
 * Optional links are left undefined until the page exists; the interface hides
 * the matching button instead of showing a dead link.
 */
export const BRAND: Readonly<{
  /** Product name */
  name: string;
  /** Short name for tight spots such as the PWA icon label */
  shortName: string;
  /** Host that serves the app, used unless VITE_HOST is set */
  host: string;
  /** Company / project website */
  website: string;
  /** Where people can ask for help */
  supportUrl?: string;
  /** Code of the permanent invite to our own server */
  supportInvite?: string;
  /** Page that sells Murphy Premium */
  premiumUrl?: string;
  /** List of Discord servers and bots */
  hubUrl: string;
  /** Public repository with the source of this modified version (AGPL-3.0) */
  sourceUrl?: string;
  /** Page for collecting feedback */
  feedbackUrl?: string;
  /** Documentation for bot developers */
  developerDocsUrl?: string;
  /** Moderation panel; `/channel/<id>` and similar are appended */
  adminPanelUrl?: string;
}> = {
  name: "Murphy Chat",
  shortName: "Murphy",
  host: "chat.themurphybot.com",
  website: "https://themurphybot.com",
  supportUrl: "https://themurphybot.com/support",
  supportInvite: "support",
  premiumUrl: "https://themurphybot.com/premium",
  hubUrl: "https://list.themurphybot.com",
  developerDocsUrl: "/developers",
};

/** Page with the apps for computers and phones */
export const DOWNLOAD_PAGE = "/download";

/** Whether this already runs inside of one of our apps */
export const isInApp = () => !!window.native || !!window.murphyApp;

/**
 * Open an object in the moderation panel
 * @param kind Object type
 * @param id Object ID
 */
export function openInAdminPanel(
  kind: "channel" | "message" | "server" | "user",
  id: string,
) {
  if (BRAND.adminPanelUrl)
    window.open(
      `${BRAND.adminPanelUrl}/${kind}/${id}`,
      "_blank",
      "noopener,noreferrer",
    );
}
