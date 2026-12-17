import {
  createEffect,
  createSignal,
  JSX,
  lazy,
  Match,
  on,
  onCleanup,
  onMount,
  Show,
  Switch,
} from "solid-js";

import { Server } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { ChannelContextMenu, ServerContextMenu } from "@murphy/app";
import { MessageCache } from "@murphy/app/interface/channels/text/MessageCache";
import { Titlebar } from "@murphy/app/interface/desktop/Titlebar";
import { useClient, useClientLifecycle } from "@murphy/client";
import { State } from "@murphy/client/Controller";
import { NotificationsWorker } from "@murphy/client/NotificationsWorker";
import { pendingUpdate } from "@murphy/common/lib/updates";
import { shouldShowWhatsNew } from "@murphy/common/lib/whatsNew";
import { useModals } from "@murphy/modal";
import {
  Navigate,
  paramsFromPathname,
  useBeforeLeave,
  useLocation,
  useNavigate,
} from "@murphy/routing";
import { useState } from "@murphy/state";
import { LAYOUT_SECTIONS } from "@murphy/state/stores/Layout";
import { LoadingScreen, useSnackbar } from "@murphy/ui";
import { preloadTextEditor } from "@murphy/ui/components/features/texteditor";

import { useLingui } from "@lingui/solid/macro";
import { Keybind, KeybindAction } from "@murphy/keybinds";
import { SlideDrawer } from "../components/ui/components/navigation/SlideDrawer";
import { Sidebar } from "./interface/Sidebar";

const DesktopActivity = lazy(() => import("@murphy/client/DesktopActivity"));

/**
 * Application layout
 */
const Interface = (props: { children: JSX.Element }) => {
  const state = useState();
  const client = useClient();
  const snackbar = useSnackbar();

  const { t } = useLingui();
  const { openModal, modals, remove } = useModals();
  const { isLoggedIn, isSwapping, lifecycle } = useClientLifecycle();
  const { pathname } = useLocation();

  useBeforeLeave((e) => {
    if (!e.defaultPrevented) {
      if (e.to === "/settings") {
        e.preventDefault();
        openModal({ type: "settings", config: "user" });
      } else if (typeof e.to === "string") {
        state.layout.setLastActivePath(e.to);
        const params = paramsFromPathname(e.to);
        if (params.channelId) state.layout.pushRecentChannel(params.channelId);
      }
    }
  });

  createEffect(() => {
    if (!isLoggedIn() && !isSwapping()) {
      state.auth.setNextPath(pathname);
    }
  });

  // once for each account and version, after everything has loaded
  createEffect(
    on(
      () => lifecycle.loadedOnce() && client().user?.id,
      async (userId) => {
        if (userId && (await shouldShowWhatsNew(client())))
          openModal({ type: "whats_new" });
      },
    ),
  );

  const navigate = useNavigate();
  onMount(() => window.native?.onNavigate?.((path) => navigate(path)));

  // soon needed by everybody who is logged in
  createEffect(() => {
    if (isLoggedIn()) preloadTextEditor();
  });

  createEffect(
    on(pendingUpdate, (reload) => {
      if (
        !reload ||
        (window.native && window.desktopConfig?.get()?.customFrame)
      )
        return;

      snackbar.show({
        message: t`An update was downloaded and is ready to install.`,
        action: t`Install update`,
        onAction: reload,
        closeOnAction: true,
        autoCloseDelay: 1e4, // Close after 10 seconds have passed
        closeable: true,
      });
    }),
  );

  function isDisconnected() {
    return [
      State.Connecting,
      State.Disconnected,
      State.Reconnecting,
      State.Offline,
    ].includes(lifecycle.state());
  }

  //Drawer slider for mobile
  let rootRef, sDrawer: SlideDrawer | undefined, sDrawerEl: HTMLElement;
  const [contRef, setContRef] = createSignal<HTMLDivElement>();
  function rstLayout() {
    state.layout.setSectionState(LAYOUT_SECTIONS.PRIMARY_SIDEBAR, false, false);
    state.layout.setSectionState(LAYOUT_SECTIONS.MEMBER_SIDEBAR, false, true);
  }
  createEffect(() => {
    //Create drawer, again if Content is recreated (e.g. switching accounts)
    const cont = contRef();
    if (cont && cont !== sDrawerEl) {
      sDrawer?.delete();
      sDrawer = new SlideDrawer(cont, rootRef!);
      sDrawerEl = cont;
    }
    //Update on layout change
    if (sDrawer) {
      const en = sDrawer.enabled;
      setTimeout(() => {
        state.setAppDrawer(en ? sDrawer : undefined);
        if (en) rstLayout();
      }, 1);
    }
  });
  onCleanup(() => {
    sDrawer?.delete();
    state.setAppDrawer((sDrawer = undefined));
  });

  return (
    <MessageCache client={client()}>
      <AppRoot ref={rootRef} class="app_root">
        <Titlebar />
        <Switch fallback={<LoadingScreen />}>
          <Match when={!isLoggedIn()}>
            <Navigate href="/login" />
          </Match>
          <Match when={lifecycle.loadedOnce()}>
            <Keybind
              keybind={KeybindAction.QUICK_SWITCH}
              onPressed={() => {
                const top = [...modals].reverse().find((m) => m.show);
                if (top?.props.type === "quick_switch") {
                  remove(top.id);
                  return;
                }
                if (
                  !modals.some((m) => m.show && m.props.type === "quick_switch")
                ) {
                  openModal({ type: "quick_switch" });
                }
              }}
            />
            <Layout
              disconnected={isDisconnected()}
              style={{ "flex-grow": 1, "min-height": 0 }}
              onDragOver={(e) => {
                if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
              }}
              onDrop={(e) => e.preventDefault()}
            >
              <Sidebar
                menuGenerator={(target) => ({
                  contextMenu: () => {
                    return (
                      <>
                        {target instanceof Server ? (
                          <ServerContextMenu server={target} />
                        ) : (
                          <ChannelContextMenu channel={target} />
                        )}
                      </>
                    );
                  },
                })}
              />
              <Content
                ref={setContRef}
                class="app_body"
                sidebar={state.layout.getSectionState(
                  LAYOUT_SECTIONS.PRIMARY_SIDEBAR,
                  true,
                )}
              >
                {props.children}
              </Content>
            </Layout>
          </Match>
        </Switch>

        <NotificationsWorker />
        <Show when={window.native?.setActivity && lifecycle.loadedOnce()}>
          <DesktopActivity />
        </Show>
      </AppRoot>
    </MessageCache>
  );
};

const AppRoot = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
});

/**
 * Parent container
 */
const Layout = styled("div", {
  base: {
    display: "flex",
    height: "100%",
    minWidth: 0,
  },
  variants: {
    disconnected: {
      //Shadow paints the home indicator area below in the same colour
      true: {
        color: "var(--md-sys-color-on-primary-container)",
        background: "var(--md-sys-color-primary-container)",
        boxShadow:
          "0 var(--inset-bottom) 0 0 var(--md-sys-color-primary-container)",
      },
      false: {
        color: "var(--md-sys-color-outline)",
        background: "var(--md-sys-color-surface)",
        boxShadow: "0 var(--inset-bottom) 0 0 var(--md-sys-color-surface)",
      },
    },
  },
});

/**
 * Main content container
 */
const Content = styled("div", {
  base: {
    background: "var(--md-sys-color-surface-container-low)",
    boxShadow:
      "0 var(--inset-bottom) 0 0 var(--md-sys-color-surface-container-lowest)",
    display: "flex",
    width: "100%",
    minWidth: 0,
  },
  variants: {
    sidebar: {
      false: {
        paddingLeft: "var(--gap-md)",
        borderTopLeftRadius: "var(--borderRadius-lg)",
        borderBottomLeftRadius: "var(--borderRadius-lg)",
        overflow: "hidden",

        _tablet: {
          paddingLeft: 0,
        },
      },
    },
  },
});

export default Interface;
