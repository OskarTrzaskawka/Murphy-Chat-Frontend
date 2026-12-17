import type { File as APIFile } from "@murphy/api";

import type { Client } from "./Client";
import type { BotListing } from "./discoverBots";

/** What somebody on the Murphy team may do, one bit each */
export const TEAM_PERMISSIONS = {
  Bots: 1,
  People: 2,
  Badges: 4,
  Premium: 8,
  Servers: 16,
  Reports: 32,
  Log: 64,
} as const;

export type TeamPermission = keyof typeof TEAM_PERMISSIONS;

export type TeamAccess = {
  member: boolean;
  owner: boolean;
  permissions: number;
  needs_two_step: boolean;
  two_step: boolean;
  waiting_bots: number;
  open_reports: number;
};

export const allowed = (
  access: TeamAccess | undefined,
  ...permissions: TeamPermission[]
) =>
  !!access?.member &&
  !access.needs_two_step &&
  (access.owner ||
    permissions.some((name) => access.permissions & TEAM_PERMISSIONS[name]));

export type TeamPerson = {
  _id: string;
  username: string;
  discriminator: string;
  display_name?: string;
  avatar?: APIFile;
  bot: boolean;
  badges: number;
  given_badges: number;
  flags: number;
  suspended_until?: string;
  premium_until?: string;
  team: boolean;
  owner: boolean;
};

export type TeamServer = {
  _id: string;
  name: string;
  description?: string;
  icon?: APIFile;
  owner: string;
  members: number;
  listed: boolean;
  official: boolean;
  banned_from_list: boolean;
};

export type TeamLogEntry = {
  _id: string;
  user: string;
  action: string;
  target?: string;
  name?: string;
  reason?: string;
};

export type TeamMember = {
  _id: string;
  permissions: number;
  note?: string;
  added_by: string;
  added_at: string;
  person?: TeamPerson;
  needs_two_step: boolean;
};

export type TeamBot = {
  person: TeamPerson;
  owner: TeamPerson;
  public: boolean;
  verified: boolean;
  listed: boolean;
  servers: number;
  permissions: number;
  request?: BotListing;
  listing?: BotListing;
  owner_bots: number;
};

export type TeamPersonDetails = {
  person: TeamPerson;
  discord: boolean;
  two_step: boolean;
  online: boolean;
  memberships: number;
  servers: TeamServer[];
  bots: TeamPerson[];
  log: TeamLogEntry[];
};

export type TeamReport = {
  _id: string;
  author?: TeamPerson | null;
  kind: "Message" | "Server" | "User";
  target: string;
  about?: TeamPerson;
  why: string;
  context: string;
  content?: string;
  status: "Created" | "Resolved" | "Rejected";
  notes: string;
};

export type TeamStats = Record<
  | "people"
  | "people_today"
  | "people_this_week"
  | "servers"
  | "servers_this_week"
  | "bots"
  | "team",
  number
>;

export type BotDecision = "Approve" | "Reject" | "Revoke" | "ShutDown";

/** Entries on one page of a list */
export const TEAM_PAGE = 25;

export type TeamPage<T> = { items: T[]; total: number };

const search = (query: string, page: number) =>
  new URLSearchParams({ query, page: String(page) });

/**
 * Panel of the Murphy team. The server checks every one of these again, so
 * whoever finds this code still can't do anything with it.
 */
export class TeamApi {
  readonly #client: Client;

  constructor(client: Client) {
    this.#client = client;
  }

  async #ask<T>(
    method: string,
    path: string,
    body?: object,
    ticket?: string,
  ): Promise<T> {
    const { baseURL, headers } = this.#client.api.config;
    const response = await fetch(`${baseURL}/team${path}`, {
      method,
      headers: {
        ...(headers as Record<string, string>),
        ...(body && { "Content-Type": "application/json" }),
        ...(ticket && { "X-MFA-Ticket": ticket }),
      },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) throw await response.text();
    return (response.status === 204 ? null : await response.json()) as T;
  }

  access = () => this.#ask<TeamAccess>("GET", "/me");
  stats = () => this.#ask<TeamStats>("GET", "/stats");
  log = (before?: string) =>
    this.#ask<{ entries: TeamLogEntry[]; people: TeamPerson[] }>(
      "GET",
      `/log${before ? `?before=${before}` : ""}`,
    );

  members = () => this.#ask<TeamMember[]>("GET", "/members");
  saveMember = (
    id: string,
    permissions: number,
    note: string,
    ticket?: string,
  ) =>
    this.#ask<TeamMember>(
      "PUT",
      `/members/${encodeURIComponent(id)}`,
      { permissions, note: note || undefined },
      ticket,
    );
  removeMember = (id: string, ticket?: string) =>
    this.#ask<null>(
      "DELETE",
      `/members/${encodeURIComponent(id)}`,
      undefined,
      ticket,
    );

  bots = () => this.#ask<TeamBot[]>("GET", "/bots");
  bot = (id: string) =>
    this.#ask<TeamBot>("GET", `/bots/${encodeURIComponent(id)}`);
  decide = (
    id: string,
    decision: BotDecision,
    reason: string,
    ticket?: string,
  ) =>
    this.#ask<null>(
      "POST",
      `/bots/${encodeURIComponent(id)}`,
      { decision, reason: reason || undefined },
      ticket,
    );

  /** Without a query these list everything, the newest first */
  listPeople = (query: string, page: number) =>
    this.#ask<TeamPage<TeamPerson>>("GET", `/people?${search(query, page)}`);
  listBots = (query: string, page: number) =>
    this.#ask<TeamPage<TeamBot>>("GET", `/bots/all?${search(query, page)}`);
  person = (id: string) =>
    this.#ask<TeamPersonDetails>("GET", `/people/${encodeURIComponent(id)}`);
  setBadges = (id: string, badges: number, ticket?: string) =>
    this.#ask<TeamPerson>("PUT", `/people/${id}/badges`, { badges }, ticket);
  setPremium = (id: string, days: number) =>
    this.#ask<TeamPerson>("PUT", `/people/${id}/premium`, { days });
  suspend = (
    id: string,
    days: number | undefined,
    reason: string,
    ticket?: string,
  ) =>
    this.#ask<TeamPerson>(
      "PUT",
      `/people/${id}/suspension`,
      { days, reason },
      ticket,
    );
  unsuspend = (id: string) =>
    this.#ask<null>("DELETE", `/people/${id}/suspension`);

  listServers = (query: string, page: number) =>
    this.#ask<TeamPage<TeamServer>>("GET", `/servers?${search(query, page)}`);
  editServer = (
    id: string,
    data: { official?: boolean; banned_from_list?: boolean; reason?: string },
  ) => this.#ask<TeamServer>("PATCH", `/servers/${id}`, data);
  deleteServer = (id: string, reason: string, ticket?: string) =>
    this.#ask<null>("DELETE", `/servers/${id}`, { reason }, ticket);

  reports = (status: TeamReport["status"], before?: string) =>
    this.#ask<TeamReport[]>(
      "GET",
      `/reports?status=${status}${before ? `&before=${before}` : ""}`,
    );
  editReport = (id: string, status: TeamReport["status"], notes: string) =>
    this.#ask<TeamReport>("PATCH", `/reports/${id}`, { status, notes });
}
