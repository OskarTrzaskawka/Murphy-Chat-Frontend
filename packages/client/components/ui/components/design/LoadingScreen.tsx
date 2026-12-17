import { Trans } from "@lingui/solid/macro";
import { Show, createSignal, onCleanup, onMount } from "solid-js";
import { styled } from "styled-system/jsx";

import { CircularProgress, Symbol, Text } from "@murphy/ui";

/**
 * How long to wait before showing troubleshooting advice
 */
const TROUBLESHOOTING_DELAY = 10_000;

/**
 * Loading screen shown while the client connects for the first time.
 *
 * If the connection does not succeed within {@link TROUBLESHOOTING_DELAY}, a
 * notice is shown so the user knows something may be wrong.
 */
export function LoadingScreen() {
  const [slow, setSlow] = createSignal(false);

  onMount(() => {
    const timer = setTimeout(() => setSlow(true), TROUBLESHOOTING_DELAY);
    onCleanup(() => clearTimeout(timer));
  });

  return (
    <Base data-loading-screen>
      <Spinner>
        <CircularProgress />
      </Spinner>

      <Show when={slow()}>
        <Notice>
          <Header>
            <Impact>
              <Symbol size={28}>wifi_off</Symbol>
              <Text class="label" size="large">
                <Trans>This is taking longer than usual.</Trans>
              </Text>
            </Impact>
            <Text class="title" size="medium">
              <Trans>You may be experiencing connection issues.</Trans>
            </Text>
          </Header>
        </Notice>
      </Show>
    </Base>
  );
}

/**
 * Full-height container that keeps the spinner centred
 */
const Base = styled("div", {
  base: {
    display: "flex",
    flexGrow: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
});

/**
 * Fixed size wrapper so the spinner does not stretch inside the flex column
 */
const Spinner = styled("div", {
  base: {
    flexShrink: 0,
    width: "48px",
    height: "48px",
  },
});

/**
 * Connection notice
 */
const Notice = styled("div", {
  base: {
    position: "absolute",
    // above the loading screen of the page, see index.html
    zIndex: 1001,
    top: "calc(50% + 110px)",
    insetInline: 0,

    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--gap-lg)",
    textAlign: "center",
    maxWidth: "42ch",
    marginInline: "auto",
    paddingInline: "var(--gap-lg)",
    color: "var(--md-sys-color-on-surface-variant, #777)",
  },
});

/**
 * Symbol, label and title
 */
const Header = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--gap-md)",
  },
});

/**
 * Symbol with label
 */
const Impact = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "var(--gap-md)",
    letterSpacing: "0.05em",
  },
});
