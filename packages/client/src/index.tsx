/**
 * Configure contexts and render App
 */
import "./sentry";

import { type Component, JSX, createEffect, lazy, on, onMount } from "solid-js";
import { render } from "solid-js/web";

import { PublicBot, PublicChannelInvite } from "@murphy/lib";
import "@murphy/ui/icons/icons.css";
import { Navigate, Route, Router, useParams } from "@solidjs/router";
import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import "mdui/mdui.css";

import { ClientContext, SoundContext, useClient } from "@murphy/client";
import { DeviceContext } from "@murphy/common";
import { I18nProvider } from "@murphy/i18n";
import { InstanceContext } from "@murphy/instance";
import { KeybindContext } from "@murphy/keybinds";
import { ModalContext, ModalRenderer, useModals } from "@murphy/modal";
import { VoiceContext } from "@murphy/rtc";
import { StateContext, SyncWorker, useState } from "@murphy/state";
import {
  FloatingManager,
  LoadTheme,
  SnackbarController,
  SnackbarProvider,
} from "@murphy/ui";

/* @refresh reload */
import "@murphy/ui/styles";

import { watchSplash } from "@murphy/common/lib/splash";
import Interface from "./Interface";
import "./index.css";

import { Friends } from "./interface/Friends";
import { HomePage } from "./interface/Home";
import { ServerHome } from "./interface/ServerHome";
import { ChannelPage } from "./interface/channels/ChannelPage";
import "./serviceWorkerInterface";

// Signing in is rare, so its code only loads when someone needs it
const auth = (
  name: Exclude<keyof typeof import("@murphy/auth"), "prototype">,
) =>
  lazy(async () => ({
    default: (await import("@murphy/auth"))[name] as Component,
  }));
const AuthPage = auth("AuthPage");

const Discover = lazy(async () => ({
  default: (await import("./interface/Discover")).Discover,
}));

const FlowConfirmReset = auth("FlowConfirmReset");
const FlowCreate = auth("FlowCreate");
const FlowDeleteAccount = auth("FlowDeleteAccount");
const FlowDiscord = auth("FlowDiscord");
const FlowLogin = auth("FlowLogin");
const FlowReset = auth("FlowReset");
const FlowVerify = auth("FlowVerify");

// A tab left open during an update can ask for files that are gone
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("reloaded-at"));
  if (Date.now() - last < 60_000) return;
  event.preventDefault();
  sessionStorage.setItem("reloaded-at", Date.now().toString());
  window.location.reload();
});

/**
 * Redirect PWA start to the last active path
 */
function PWARedirect() {
  const state = useState();
  return <Navigate href={state.layout.getLastActivePath()} />;
}

/**
 * Open settings and redirect to last active path
 */
function SettingsRedirect() {
  const { openModal } = useModals();

  onMount(() => openModal({ type: "settings", config: "user" }));
  return <PWARedirect />;
}

/**
 * Open invite and redirect to last active path
 */
function InviteRedirect() {
  const params = useParams();
  const client = useClient();
  const { openModal, showError } = useModals();

  onMount(() => {
    if (params.code) {
      client()
        // TODO: add a helper to the API client for this
        .api.get(`/invites/${params.code as ""}`)
        .then((invite) => PublicChannelInvite.from(client(), invite))
        .then((invite) => openModal({ type: "invite", invite }))
        .catch(showError);
    }
  });

  return <PWARedirect />;
}

/**
 * Open bot invite and redirect to last active path
 */
function BotRedirect() {
  const params = useParams();
  const client = useClient();
  const { openModal, showError } = useModals();

  onMount(() => {
    if (params.code) {
      client()
        // TODO: add a helper to the API client for this
        .api.get(`/bots/${params.code as ""}/invite`)
        .then((invite) => new PublicBot(client(), invite))
        .then((invite) => openModal({ type: "add_bot", invite }))
        .catch(showError);
    }
  });

  return <PWARedirect />;
}

/**
 * Drop cached queries whenever the active client is replaced, so they no longer
 * hold into old data.
 */
function QueryCacheReset(props: { client: QueryClient }) {
  const client = useClient();
  createEffect(on(client, () => props.client.clear(), { defer: true }));
  return null;
}

function MountContext(props: { children?: JSX.Element }) {
  const client = new QueryClient();

  return (
    <StateContext>
      <KeybindContext>
        <ModalContext>
          <ClientContext preLoad={<LoadTheme />}>
            <SoundContext>
              <VoiceContext>
                <QueryClientProvider client={client}>
                  <QueryCacheReset client={client} />
                  {props.children}
                  <ModalRenderer />
                  <FloatingManager />
                </QueryClientProvider>
              </VoiceContext>
            </SoundContext>
            <SyncWorker />
          </ClientContext>
        </ModalContext>
      </KeybindContext>
    </StateContext>
  );
}

const routes = () => (
  <Route component={MountContext}>
    <Route path="/login" component={AuthPage as never}>
      <Route path="/delete/:token" component={FlowDeleteAccount} />
      <Route path="/create" component={FlowCreate} />
      <Route path="/create/:code" component={FlowCreate} />
      <Route path="/auth" component={FlowLogin} />
      <Route path="/discord" component={FlowDiscord} />
      <Route path="/reset" component={FlowReset} />
      <Route path="/verify/:token" component={FlowVerify} />
      <Route path="/reset/:token" component={FlowConfirmReset} />
      <Route path="/*" component={FlowLogin} />
    </Route>
    <Route path="/" component={Interface as never}>
      <Route path="/pwa" component={PWARedirect} />
      <Route path="/settings" component={SettingsRedirect} />
      <Route path="/invite/:code" component={InviteRedirect} />
      <Route path="/bot/:code" component={BotRedirect} />
      <Route path="/friends" component={Friends} />
      <Route path="/discover" component={Discover} />
      <Route path="/discover/bots" component={DiscoverBots} />
      <Route path="/server/:server/*">
        <Route path="/channel/:channel/*" component={ChannelPage} />
        <Route path="/*" component={ServerHome} />
      </Route>
      <Route path="/channel/:channel/*" component={ChannelPage} />
      <Route path="/*" component={HomePage} />
    </Route>
  </Route>
);

/** Doesn't need an account, or even a connection to the server */
const DiscoverBots = lazy(async () => ({
  default: (await import("./interface/discover/Bots")).DiscoverBots,
}));
const Developers = lazy(async () => ({
  default: (await import("./interface/developers/Developers")).Developers,
}));
const Download = lazy(async () => ({
  default: (await import("./interface/Download")).Download,
}));

const snackbarCtrl = new SnackbarController();

/**
 * Move into top window if the client was loaded inside itself
 */
function escapeSelfEmbed() {
  if (window.self === window.top) return false;

  try {
    // reading a cross-origin parent's location throws, leave those embeds be
    if (window.top!.location.origin !== window.location.origin) return false;
  } catch {
    return false;
  }

  window.top!.location.href = window.location.href;
  return true;
}

if (!escapeSelfEmbed()) {
  const root = document.getElementById("root") as HTMLElement;
  render(
    () => (
      <DeviceContext>
        <I18nProvider>
          <SnackbarProvider controller={snackbarCtrl}>
            <Router>
              <Route path="/download" component={Download} />
              <Route path="/developers" component={Developers} />
              <Route path="/i/:host" component={InstanceContext}>
                {routes()}
              </Route>
              <Route path="/" component={InstanceContext}>
                {routes()}
              </Route>
            </Router>
            {/* <ReportBug /> */}
          </SnackbarProvider>
        </I18nProvider>
      </DeviceContext>
    ),
    root,
  );
  watchSplash(root);
}
