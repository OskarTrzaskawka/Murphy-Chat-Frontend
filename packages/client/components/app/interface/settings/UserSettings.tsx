import { BRAND, DOWNLOAD_PAGE, isInApp } from "@murphy/common/lib/brand";
import { lazy, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { Server } from "@murphy/lib";
import { css } from "styled-system/css";

import { useClient, useClientLifecycle } from "@murphy/client";
import { useInstance } from "@murphy/instance";
import { useUser } from "@murphy/markdown/users";
import { useModals } from "@murphy/modal";
import { ColouredText, Column, Symbol, Text } from "@murphy/ui";

import pkg from "../../../../../../package.json";

import { SettingsConfiguration } from ".";
import { BackCard, UpdateCard } from "./user/_AccountCard";
import Accessibility from "./user/Accessibility";
import { MyAccount } from "./user/Account";
import AdvancedSettings from "./user/Advanced";
import { AppearanceMenu } from "./user/appearance";
import { Badges } from "./user/Badges";
import { MyBots, ViewBot } from "./user/bots";
import { Feedback } from "./user/Feedback";
import { KeybindSettings } from "./user/keybinds/Keybinds";
import { LanguageSettings } from "./user/Language";
import Native from "./user/Native";
import Notifications from "./user/notifications/Notifications";
import { SoundSettings } from "./user/notifications/Sounds";
import { OtherProjects } from "./user/OtherProjects";
import { Premium } from "./user/Premium";
import { Privacy } from "./user/Privacy";
import { EditProfile } from "./user/profile";
import { allowed, useTeamAccess } from "./user/team/shared";
import { VoiceSettings } from "./user/voice/VoiceSettings";

// nobody else has to download the panel of our team
const TeamPanel = lazy(() => import("./user/team"));

const Config: SettingsConfiguration<{ server: Server }> = {
  /**
   * Page titles
   * @param key
   */
  title(ctx, key) {
    if (key.startsWith("bots/")) {
      const user = useUser(key.substring(5));
      return user()!.username;
    }

    return ctx.entries
      .flatMap((category) => category.entries)
      .find((entry) => entry.id === key)?.title as string;
  },

  /**
   * Render the current client settings page
   */
  // we take care of the reactivity ourselves
  /* eslint-disable solid/reactivity */
  /* eslint-disable solid/components-return-once */
  render(props) {
    const id = props.page();
    const client = useClient();

    if (id?.startsWith("bots/")) {
      const bot = client().bots.get(id.substring("bots/".length))!;
      return <ViewBot bot={bot!} />;
    }

    if (id?.startsWith("team")) return <TeamPanel page={id} />;

    switch (id) {
      case "account":
        return <MyAccount onClose={props.onClose} />;
      case "appearance":
        return <AppearanceMenu />;
      case "advanced":
        return <AdvancedSettings />;
      case "accessibility":
        return <Accessibility />;
      case "badges":
        return <Badges />;
      case "profile":
        return <EditProfile />;
      case "privacy":
        return <Privacy />;
      case "sounds":
        return <SoundSettings />;
      case "bots":
        return <MyBots />;
      case "language":
        return <LanguageSettings />;
      case "feedback":
        return <Feedback />;
      case "projects":
        return <OtherProjects />;
      case "premium":
        return <Premium />;
      case "native":
        return <Native />;
      case "voice":
        return <VoiceSettings />;
      case "notifications":
        return <Notifications isDesktop={!!window.native} />;
      case "keybinds":
        return <KeybindSettings />;
      default:
        return null;
    }
  },
  /* eslint-enable solid/reactivity */
  /* eslint-enable solid/components-return-once */

  /**
   * Generate list of categories / entries for client settings
   * @returns List
   */
  list(_, onClose) {
    const { pop, openModal } = useModals();
    const { logout } = useClientLifecycle();
    const { limits, config } = useInstance();
    const { t } = useLingui();
    const team = useTeamAccess().data;

    return {
      context: null!,
      prepend: (
        <Column gap="s">
          <BackCard onClose={onClose} />
          <UpdateCard />
          <div />
        </Column>
      ),
      append: (
        <Column gap="none">
          <Text class="label">
            <span class={css({ userSelect: "none", fontWeight: "bold" })}>
              <Trans>Version:</Trans>
            </span>{" "}
            <span class={css({ userSelect: "all" })}>{pkg.version}</span>
          </Text>
          <Show when={window.native}>
            <Text class="label">
              <Trans>Murphy Chat for Desktop</Trans>{" "}
              {window.native.versions.desktop()}
            </Text>
            <Text class="label">
              <span
                class={css({
                  fontSize: "0.8em",
                  lineHeight: "0.8em",
                  opacity: "0.5",
                })}
              >
                {window.native.versions.electron()},{" "}
                {window.native.versions.node()},{" "}
                {window.native.versions.chrome()}
              </span>
            </Text>
          </Show>
          <Show when={config.features.legal_links}>
            {(links) => (
              <Text class="label">
                <span
                  class={css({
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.5em",
                    opacity: "0.5",
                    "& a": {
                      color: "inherit",
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline" },
                    },
                  })}
                >
                  <Show when={links().terms_of_service}>
                    <a
                      href={links().terms_of_service}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Trans>Terms</Trans>
                    </a>
                  </Show>
                  <Show when={links().privacy_policy}>
                    <a
                      href={links().privacy_policy}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Trans>Privacy</Trans>
                    </a>
                  </Show>
                  <Show when={links().guidelines}>
                    <a
                      href={links().guidelines}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Trans>Guidelines</Trans>
                    </a>
                  </Show>
                </span>
              </Text>
            )}
          </Show>
        </Column>
      ),
      entries: [
        {
          title: <Trans>Your account</Trans>,
          entries: [
            {
              id: "profile",
              icon: <Symbol size={20}>account_circle</Symbol>,
              title: <Trans>Profile</Trans>,
              description: (
                <Trans>
                  What other people see when they open your profile.
                </Trans>
              ),
              search: t`Profile name picture avatar banner pronouns about me bio server`,
            },
            {
              id: "badges",
              icon: <Symbol size={20}>military_tech</Symbol>,
              title: <Trans>Badges</Trans>,
              description: (
                <Trans>What you have earned and what comes next.</Trans>
              ),
              search: t`Badges levels account age voice messages pioneer`,
            },
            {
              id: "account",
              icon: <Symbol size={20}>shield_person</Symbol>,
              title: <Trans>Account and login</Trans>,
              description: (
                <Trans>
                  Your login details, protection and the devices you use.
                </Trans>
              ),
              search: t`Account login username email password two-step 2FA recovery codes devices sessions log out delete disable`,
            },
            {
              id: "privacy",
              icon: <Symbol size={20}>lock</Symbol>,
              title: <Trans>Privacy</Trans>,
              description: (
                <Trans>
                  Who can't contact you, and documents about your data.
                </Trans>
              ),
              search: t`Privacy blocked people unblock policy terms data`,
            },
            {
              id: "premium",
              icon: <Symbol size={20}>workspace_premium</Symbol>,
              title: "Murphy Premium",
              description: (
                <Trans>One subscription for the bot and for chat.</Trans>
              ),
              search: t`Murphy Premium subscription plan Discord connect payment`,
            },
          ],
        },
        {
          title: <Trans>App</Trans>,
          entries: [
            {
              id: "appearance",
              icon: <Symbol size={20}>palette</Symbol>,
              title: <Trans>Appearance</Trans>,
              description: (
                <Trans>
                  Colours, text and the shape of pictures. Changes work right
                  away.
                </Trans>
              ),
              search: t`Appearance theme light dark colour compact messages text size spacing avatar shape font send button`,
            },
            {
              id: "notifications",
              icon: <Symbol size={20}>notifications</Symbol>,
              title: <Trans>Notifications</Trans>,
              description: (
                <Trans>Decide what may interrupt you on this device.</Trans>
              ),
              search: t`Notifications desktop push test`,
            },
            {
              id: "sounds",
              icon: <Symbol size={20}>music_note</Symbol>,
              title: <Trans>Sounds</Trans>,
              description: (
                <Trans>Know what happened without looking at the screen.</Trans>
              ),
              search: t`Sounds volume doorbell join leave call ringtone message microphone names out loud stream`,
            },
            {
              id: "voice",
              icon: <Symbol size={20}>mic</Symbol>,
              title: limits().video ? (
                <Trans>Voice & Video</Trans>
              ) : (
                <Trans>Voice</Trans>
              ),
              description: (
                <Trans>
                  Check your microphone before someone asks if you can be heard.
                </Trans>
              ),
              search: t`Voice video microphone speakers camera test volume push to talk noise echo screen share`,
            },
            {
              id: "accessibility",
              icon: <Symbol size={20}>accessibility_new</Symbol>,
              title: <Trans>Accessibility</Trans>,
              description: (
                <Trans>Options that make the app easier to read and use.</Trans>
              ),
              search: t`Accessibility GIF motion transparency dyslexia font larger text`,
            },
            {
              id: "keybinds",
              icon: <Symbol size={20}>keyboard</Symbol>,
              title: <Trans>Keybinds</Trans>,
              description: <Trans>Choose a row, then press the new key.</Trans>,
              search: t`Keybinds keyboard shortcuts keys mute deafen switch channel`,
            },
            {
              id: "language",
              icon: <Symbol size={20}>language</Symbol>,
              title: <Trans>Language</Trans>,
              description: (
                <Trans>
                  Language of the app, and how dates and times are written.
                </Trans>
              ),
              search: t`Language Polish English date time format`,
            },
            {
              id: "native",
              hidden: !window.native,
              icon: <Symbol size={20}>desktop_windows</Symbol>,
              title: <Trans>Desktop app</Trans>,
              description: (
                <Trans>How the app starts and behaves on this computer.</Trans>
              ),
              search: t`Desktop app start tray window spellchecker hardware acceleration`,
            },
          ],
        },
        {
          title: <Trans>More</Trans>,
          entries: [
            {
              id: "bots",
              icon: <Symbol size={20}>smart_toy</Symbol>,
              title: <Trans>My Bots</Trans>,
              description: <Trans>Bots you have made.</Trans>,
              search: t`Bots token create developer`,
            },
            {
              id: "advanced",
              icon: <Symbol size={20}>tune</Symbol>,
              title: <Trans>Advanced</Trans>,
              description: (
                <Trans>Tools for bot makers and for finding problems.</Trans>
              ),
              search: t`Advanced developer mode copy ID details support reload`,
            },
            {
              id: "feedback",
              hidden:
                !BRAND.feedbackUrl && !BRAND.supportUrl && !BRAND.supportInvite,
              icon: <Symbol size={20}>support</Symbol>,
              title: <Trans>Help</Trans>,
              description: <Trans>Ask a question or share an idea.</Trans>,
              search: t`Help support server contact feedback`,
            },
            {
              hidden: isInApp(),
              icon: <Symbol size={20}>download</Symbol>,
              title: <Trans>Get the app</Trans>,
              search: t`Download app Windows Android iPhone phone computer`,
              onClick: () => window.open(DOWNLOAD_PAGE, "_blank"),
            },
            {
              icon: <Symbol size={20}>celebration</Symbol>,
              title: <Trans>What's new</Trans>,
              search: t`What's new changelog version`,
              onClick: () => openModal({ type: "whats_new" }),
            },
            {
              id: "projects",
              icon: <Symbol size={20}>rocket_launch</Symbol>,
              title: <Trans>Other projects</Trans>,
              description: <Trans>The Murphy bot and Murphy Hub.</Trans>,
              search: t`Murphy Hub Discord bot website`,
            },
          ],
        },
        {
          hidden: !team?.member,
          title: <Trans>For the creators</Trans>,
          entries: [
            {
              id: "team",
              icon: <Symbol size={20}>shield_person</Symbol>,
              title: <Trans>Team panel</Trans>,
              description: (
                <Trans>
                  Only for the people who make Murphy Chat. Everything that you
                  do here is written into the log.
                </Trans>
              ),
              search: t`Team panel creators numbers`,
            },
            {
              id: "team-bots",
              hidden: !allowed(team, "Bots"),
              icon: <Symbol size={20}>smart_toy</Symbol>,
              title: <Trans>Check bots</Trans>,
              description: (
                <Trans>
                  Bots get into the public list only after one of us has looked
                  at them.
                </Trans>
              ),
              search: t`Team check bots verify`,
            },
            {
              id: "team-people",
              hidden: !allowed(team, "People", "Badges", "Premium"),
              icon: <Symbol size={20}>group</Symbol>,
              title: <Trans>People</Trans>,
              description: <Trans>Badges, Premium and suspensions.</Trans>,
              search: t`Team people badges Premium suspend ban`,
            },
            {
              id: "team-servers",
              hidden: !allowed(team, "Servers"),
              icon: <Symbol size={20}>dns</Symbol>,
              title: <Trans>Servers</Trans>,
              description: <Trans>Which servers may be in the list.</Trans>,
              search: t`Team servers official list`,
            },
            {
              id: "team-reports",
              hidden: !allowed(team, "Reports"),
              icon: <Symbol size={20}>flag</Symbol>,
              title: <Trans>Reports</Trans>,
              description: <Trans>What people complain about.</Trans>,
              search: t`Team reports complaints`,
            },
            {
              id: "team-members",
              hidden: !team?.owner,
              icon: <Symbol size={20}>key</Symbol>,
              title: <Trans>Access</Trans>,
              description: (
                <Trans>Who is on the team, and what they may do.</Trans>
              ),
              search: t`Team access permissions add`,
            },
            {
              id: "team-log",
              hidden: !allowed(team, "Log"),
              icon: <Symbol size={20}>history</Symbol>,
              title: <Trans>Team log</Trans>,
              description: <Trans>Who did what. Nobody can change it.</Trans>,
              search: t`Team log history`,
            },
          ],
        },
        {
          entries: [
            {
              hidden: !BRAND.sourceUrl,
              href: BRAND.sourceUrl,
              icon: <Symbol size={20}>memory</Symbol>,
              title: <Trans>Source Code</Trans>,
            },
            {
              id: "logout",
              icon: (
                <Symbol size={20} color="var(--md-sys-color-error)">
                  logout
                </Symbol>
              ),
              title: (
                <ColouredText colour="var(--md-sys-color-error)">
                  <Trans>Log Out</Trans>
                </ColouredText>
              ),
              onClick() {
                pop();
                logout();
              },
            },
          ],
        },
      ],
    };
  },
};

export default Config;
