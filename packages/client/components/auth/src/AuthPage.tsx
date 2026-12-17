import { Trans, useLingui } from "@lingui/solid/macro";
import { Titlebar } from "@murphy/app/interface/desktop/Titlebar";
import { useClientLifecycle } from "@murphy/client";
import { State } from "@murphy/client/Controller";
import { BRAND, DOWNLOAD_PAGE, isInApp } from "@murphy/common/lib/brand";
import { useInstance } from "@murphy/instance";
import { useModals } from "@murphy/modal";
import { A, useLocation } from "@murphy/routing";
import { useState } from "@murphy/state";
import { IconButton, Symbol } from "@murphy/ui";
import {
  createEffect,
  createMemo,
  createSignal,
  JSX,
  on,
  onCleanup,
  onMount,
  Show,
} from "solid-js";
import Wordmark from "../../../public/assets/web/wordmark.svg?component-solid";
import { AuthHero } from "./AuthHero";
import {
  AccountSwitch,
  Brand,
  Content,
  FlowStack,
  flowWrap,
  Footer,
  GetApp,
  Hero,
  Page,
  root,
  Topbar,
} from "./AuthLayout";
import { LanguageSwitch } from "./LanguageSwitch";
import { BubbleMood, BubbleProvider, FlowBase, FlowBubble } from "./flows/Flow";

/**
 * How long after the last keystroke the bubble keeps showing typing
 */
const TYPING_IDLE_MS = 1000;

/**
 * How long the bubble shows an error before settling again
 */
const ERROR_FLASH_MS = 900;

/**
 * How long the bubble shows a success before settling again
 */
const SUCCESS_FLASH_MS = 1400;

/**
 * Shared layout for every logged-out account flow.
 */
let hasMountedAuthFlow = false;

export function AuthPage(props: { children: JSX.Element }) {
  const { t } = useLingui();
  const { config } = useInstance();
  const legal = () => config.features.legal_links;
  const state = useState();
  const location = useLocation();
  const { lifecycle } = useClientLifecycle();
  const { openModal } = useModals();

  const isCreate = () => location.pathname.includes("/login/create");

  const [typing, setTyping] = createSignal(false);
  const [pendingSubmits, setPendingSubmits] = createSignal(0);
  const [erroring, setErroring] = createSignal(false);
  const [succeeding, setSucceeding] = createSignal(false);
  const [errorCount, setErrorCount] = createSignal(0);
  let typingTimer: ReturnType<typeof setTimeout> | undefined;
  let errorTimer: ReturnType<typeof setTimeout> | undefined;
  let successTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    clearTimeout(typingTimer);
    clearTimeout(errorTimer);
    clearTimeout(successTimer);
  });

  // most important first: errors, waiting on the server, success, typing
  const bubbleMood = createMemo<BubbleMood>(() => {
    if (erroring()) return "error";
    if (pendingSubmits() > 0 || lifecycle.state() === State.LoggingIn)
      return "submitting";
    if (succeeding()) return "success";
    if (typing()) return "typing";
    return "idle";
  });

  const bubbleControls = {
    beginSubmit() {
      setPendingSubmits((count) => count + 1);

      let finished = false;
      return () => {
        if (finished) return;
        finished = true;
        setPendingSubmits((count) => count - 1);
      };
    },
    flashError() {
      clearTimeout(successTimer);
      setSucceeding(false);
      setErroring(true);
      setErrorCount((count) => count + 1);
      clearTimeout(errorTimer);
      errorTimer = setTimeout(() => setErroring(false), ERROR_FLASH_MS);
    },
    flashSuccess() {
      clearTimeout(errorTimer);
      setErroring(false);
      setSucceeding(true);
      clearTimeout(successTimer);
      successTimer = setTimeout(() => setSucceeding(false), SUCCESS_FLASH_MS);
    },
  };

  /**
   * Treat any input inside the current flow as typing
   */
  function onFlowInput() {
    setTyping(true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => setTyping(false), TYPING_IDLE_MS);
  }
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flowElement: HTMLDivElement | undefined;
  let bubbleElement: HTMLDivElement | undefined;
  let activeFlowAnimation: Animation | undefined;
  let activeBubbleAnimation: Animation | undefined;
  let bubbleTop: number | undefined;
  // until the first layout settles (e.g. web fonts swapping in), the bubble
  // snaps to its position instead of gliding into view
  let bubbleSettled = false;

  /**
   * Glide the shared bubble to its new position when the flow below it
   * changes height, starting from wherever it is currently drawn.
   */
  function followFlowHeight() {
    if (!bubbleElement) return;

    const nextTop = bubbleElement.offsetTop;
    const previousTop = bubbleTop;
    bubbleTop = nextTop;

    if (
      !bubbleSettled ||
      previousTop === undefined ||
      previousTop === nextTop ||
      reduceMotion
    )
      return;

    // offset of an in-flight glide, relative to the previous position
    const inFlight = new DOMMatrixReadOnly(
      getComputedStyle(bubbleElement).transform,
    ).m42;

    activeBubbleAnimation?.cancel();
    activeBubbleAnimation = bubbleElement.animate(
      [
        { transform: `translateY(${previousTop + inFlight - nextTop}px)` },
        { transform: "translateY(0)" },
      ],
      {
        duration: 140,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      },
    );
  }

  onMount(() => {
    followFlowHeight();

    const observer = new ResizeObserver(followFlowHeight);
    observer.observe(flowElement!);
    onCleanup(() => observer.disconnect());

    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          bubbleTop = bubbleElement?.offsetTop;
          bubbleSettled = true;
        }),
      ),
    );
  });

  createEffect(
    on(
      () => location.pathname,
      () => {
        const shouldAnimate = hasMountedAuthFlow;
        hasMountedAuthFlow = true;

        if (shouldAnimate && !reduceMotion) {
          requestAnimationFrame(() => {
            activeFlowAnimation?.cancel();
            activeFlowAnimation = flowElement?.animate(
              [
                {
                  opacity: 0,
                  transform: "translate3d(20px, 6px, 0)",
                },
                {
                  opacity: 1,
                  transform: "translate3d(0, 0, 0)",
                },
              ],
              {
                duration: 280,
                easing: "cubic-bezier(0.05, 0.7, 0.1, 1)",
              },
            );
          });
        }
      },
    ),
  );

  return (
    <div use:scrollable={{ class: root }}>
      <Titlebar />
      <Page>
        <Hero>
          <AuthHero />
        </Hero>

        <Content>
          <Topbar>
            <Brand header>
              <Show
                when={
                  (lifecycle.state() === State.Error ||
                    lifecycle.state() === State.Ready) &&
                  state.auth.hasMultiSession()
                }
              >
                <IconButton
                  variant="tonal"
                  aria-label={t`Cancel login`}
                  onPress={() => {
                    state.auth.popNextPath();
                    openModal({ type: "swap_user" });
                  }}
                >
                  <Symbol size={24}>arrow_back</Symbol>
                </IconButton>
              </Show>
              <Wordmark />
            </Brand>

            <AccountSwitch>
              <Show
                when={isCreate()}
                fallback={
                  <>
                    <span>
                      <Trans>New to Murphy Chat?</Trans>
                    </span>
                    <A href="/login/create">
                      <Trans>Create account</Trans>
                    </A>
                  </>
                }
              >
                <span>
                  <Trans>Already have an account?</Trans>
                </span>
                <A href="/login/auth">
                  <Trans>Log in</Trans>
                </A>
              </Show>

              <IconButton
                variant="tonal"
                aria-label={t`Switch between light and dark theme`}
                onPress={() =>
                  state.theme.setMode(
                    state.theme.activeTheme.darkMode ? "light" : "dark",
                  )
                }
              >
                <Symbol size={20} fill>
                  dark_mode
                </Symbol>
              </IconButton>
            </AccountSwitch>
          </Topbar>

          <div use:scrollable={{ class: flowWrap }}>
            <FlowStack>
              <FlowBubble
                ref={bubbleElement}
                mood={bubbleMood()}
                errorCount={errorCount()}
              />
              <div
                ref={flowElement}
                style={{ width: "100%" }}
                onInput={onFlowInput}
              >
                <BubbleProvider value={bubbleControls}>
                  <FlowBase>{props.children}</FlowBase>
                </BubbleProvider>
              </div>
            </FlowStack>
          </div>

          <Show when={!isInApp()}>
            <GetApp href={DOWNLOAD_PAGE} target="_blank">
              <Symbol size={18}>download</Symbol>
              <Trans>Get the app</Trans>
            </GetApp>
          </Show>

          <Footer>
            <nav aria-label={t`Legal`}>
              <Show when={legal()?.terms_of_service}>
                {(url) => (
                  <a href={url()} target="_blank" rel="noopener noreferrer">
                    <Trans>Terms</Trans>
                  </a>
                )}
              </Show>
              <Show when={legal()?.privacy_policy}>
                {(url) => (
                  <a href={url()} target="_blank" rel="noopener noreferrer">
                    <Trans>Privacy</Trans>
                  </a>
                )}
              </Show>
              <Show when={BRAND.supportUrl}>
                <a
                  href={BRAND.supportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Trans>Help</Trans>
                </a>
              </Show>
            </nav>
            <LanguageSwitch />
          </Footer>
        </Content>
      </Page>
    </div>
  );
}
