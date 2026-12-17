import {
  createMemo,
  createSignal,
  For,
  Match,
  onCleanup,
  onMount,
  Show,
  Switch,
} from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { useQuery, useQueryClient } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { BRAND } from "@murphy/common/lib/brand";
import { type PremiumPlan, PremiumApi } from "@murphy/common/lib/premium";
import { useTime } from "@murphy/i18n";
import { sharedLimits } from "@murphy/lib/limits";
import { activePremium } from "@murphy/lib/premium";
import { Button, CategoryButton, Symbol, useSnackbar } from "@murphy/ui";

import contours from "../../../../../public/assets/brand/contours.svg";

import { Section } from "../_layout/Section";

const QUERY_KEY = ["murphy-premium"];

/**
 * Murphy Premium: current status, the Discord connection and plans
 */
export function Premium() {
  const { t, i18n } = useLingui();
  const client = useClient();
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const dayjs = useTime();
  const api = createMemo(() => new PremiumApi(client()));
  const [busy, setBusy] = createSignal(false);
  const [waiting, setWaiting] = createSignal(false);

  const query = useQuery(() => ({
    queryKey: QUERY_KEY,
    queryFn: () => api().status(),
    retry: false,
  }));

  // Discord opens in its own window, so look again when people come back
  onMount(() => {
    const onFocus = () => {
      if (!waiting()) return;
      setWaiting(false);
      void query.refetch();
    };
    window.addEventListener("focus", onFocus);
    onCleanup(() => window.removeEventListener("focus", onFocus));
  });

  const active = () => activePremium(client());

  /** Numbers come from the server, so this always says what really applies */
  const perks = () => {
    const limits = client().configuration?.features.limits;
    if (!limits?.premium) return [];
    const { premium, default: free } = limits;
    const number = (value: number) =>
      new Intl.NumberFormat(i18n().locale).format(value);
    const size = (of: typeof free) =>
      Math.round(of.file_upload_size_limits.attachments / 1_000_000);

    return [
      {
        icon: "notes",
        text: t`Messages of up to ${number(premium.message_length)} characters instead of ${number(free.message_length)}`,
      },
      {
        icon: "upload_file",
        text: t`Files of up to ${size(premium)} MB instead of ${size(free)} MB`,
      },
      {
        icon: "attach_file",
        text: t`${premium.message_attachments} files in one message instead of ${free.message_attachments}`,
      },
      {
        icon: "groups",
        text: t`Up to ${premium.servers} servers instead of ${free.servers}`,
      },
      {
        icon: "gif_box",
        text: t`A moving avatar and banner on your profile`,
      },
      {
        icon: "palette",
        text: t`Profile effects and frames, nameplates, avatar decorations, name styles and fonts`,
      },
      {
        icon: "mood",
        text: t`Emoji and stickers from your servers everywhere, also in private messages`,
      },
      ...(premium.video_resolution[1] > free.video_resolution[1]
        ? [
            {
              icon: "screen_share",
              text: t`Screen sharing in up to ${premium.video_resolution[1]}p and 60 FPS instead of ${free.video_resolution[1]}p`,
            },
          ]
        : []),
      {
        icon: "smart_toy",
        text: t`Up to ${premium.bots} bots of your own instead of ${free.bots}`,
      },
      {
        icon: "workspace_premium",
        text: t`A Premium badge on your profile`,
      },
    ];
  };

  /** What servers get while their owner has Premium */
  const serverPerks = () => {
    const limits = client().configuration?.features.limits;
    if (!limits?.premium_server) return [];
    const { premium_server: premium, global: free } = limits;
    const shared = sharedLimits(client());

    return [
      {
        icon: "link",
        text: t`Your own invite address that never expires`,
      },
      {
        icon: "travel_explore",
        text: t`A place at the top of the public list`,
      },
      ...(shared
        ? [
            {
              icon: "group",
              text: t`For every member: messages of up to ${shared.message_length} characters, ${shared.message_attachments} files at once and screen sharing in ${shared.video_resolution[1]}p`,
            },
          ]
        : []),
      {
        icon: "gif_box",
        text: t`A moving server icon and banner`,
      },
      {
        icon: "sentiment_satisfied",
        text: t`${premium.server_emoji} emoji and ${premium.server_stickers} stickers instead of ${free.server_emoji} and ${free.server_stickers}`,
      },
      {
        icon: "tag",
        text: t`${premium.server_channels} channels and ${premium.server_roles} roles instead of ${free.server_channels} and ${free.server_roles}`,
      },
      {
        icon: "workspace_premium",
        text: t`A Premium badge next to the server name`,
      },
    ];
  };

  const planName = () =>
    query.data?.plans?.find((plan) => plan.id === query.data?.plan)?.label;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      console.error(error);
      snackbar.show({
        message: t`Premium can't be reached right now. Try again in a moment.`,
        closeable: true,
      });
    } finally {
      setBusy(false);
    }
  }

  function connect() {
    // opened right away, as browsers block windows that open later
    const popup = window.open("", "murphy-premium", "width=520,height=760");
    void run(async () => {
      try {
        const { url } = await api().connect();
        if (popup) popup.location.href = url;
        else location.href = url;
        setWaiting(true);
      } catch (error) {
        popup?.close();
        throw error;
      }
    });
  }

  const price = (plan: PremiumPlan) =>
    new Intl.NumberFormat(i18n().locale, {
      style: "currency",
      currency: plan.currency,
    }).format(plan.priceCents / 100);

  return (
    <div>
      <Hero style={{ "background-image": `url("${contours}")` }}>
        <Symbol size={40} fill>
          workspace_premium
        </Symbol>
        <Show
          when={active()}
          fallback={
            <>
              <h2>
                <Trans>One Premium for everything Murphy</Trans>
              </h2>
              <p>
                <Trans>
                  Already have Premium for the Murphy bot? Connect Discord and
                  it counts here too, at no extra cost.
                </Trans>
              </p>
            </>
          }
        >
          {(premium) => (
            <>
              <h2>
                <Trans>You have Murphy Premium</Trans>
              </h2>
              <p>
                <Show
                  when={query.data?.linked && !query.data.expiresAt}
                  fallback={
                    <Trans>
                      Active until{" "}
                      {dayjs(
                        query.data?.expiresAt ??
                          +new Date(premium().expires_at),
                      ).format("LL")}
                    </Trans>
                  }
                >
                  <Trans>Active without an end date</Trans>
                </Show>
              </p>
            </>
          )}
        </Show>
        <Show when={query.data && !query.data.linked}>
          <Button isDisabled={busy()} onPress={connect}>
            <Symbol size={20}>link</Symbol>
            <Trans>Connect Discord</Trans>
          </Button>
        </Show>
      </Hero>

      <Section title={<Trans>What you get in Murphy Chat</Trans>} plain>
        <Perks>
          <For each={perks()}>
            {(perk) => (
              <li>
                <Symbol size={22}>{perk.icon}</Symbol>
                <span>{perk.text}</span>
              </li>
            )}
          </For>
        </Perks>
      </Section>

      <Show when={serverPerks().length}>
        <Section
          title={<Trans>Servers you own</Trans>}
          description={
            <Trans>
              They keep these as long as you are the owner and have Premium.
            </Trans>
          }
          plain
        >
          <Perks>
            <For each={serverPerks()}>
              {(perk) => (
                <li>
                  <Symbol size={22}>{perk.icon}</Symbol>
                  <span>{perk.text}</span>
                </li>
              )}
            </For>
          </Perks>
        </Section>
      </Show>

      <Switch>
        <Match when={query.isError}>
          <Section>
            <CategoryButton
              icon={<Symbol>cloud_off</Symbol>}
              description={<Trans>Your Premium itself isn't affected.</Trans>}
              action={
                <Button
                  size="sm"
                  variant="tonal"
                  onPress={() => void query.refetch()}
                >
                  <Trans>Try again</Trans>
                </Button>
              }
            >
              <Trans>Can't check the Discord connection</Trans>
            </CategoryButton>
          </Section>
        </Match>
        <Match when={query.data?.linked}>
          {(linked) => (
            <Section title={<Trans>Connection</Trans>}>
              <CategoryButton
                icon={<Symbol>link</Symbol>}
                description={
                  <Show
                    when={planName()}
                    fallback={<Trans>No active plan on this account</Trans>}
                  >
                    <Trans>Plan: {planName()}</Trans>
                  </Show>
                }
                action={
                  <Button
                    size="sm"
                    variant="tonal"
                    isDisabled={busy()}
                    onPress={() =>
                      void run(async () => {
                        const status = await api().sync();
                        queryClient.setQueryData(QUERY_KEY, {
                          ...query.data,
                          ...status,
                        });
                      })
                    }
                  >
                    <Trans>Refresh</Trans>
                  </Button>
                }
              >
                <Trans>Discord: {linked().name}</Trans>
              </CategoryButton>
              <CategoryButton
                icon={<Symbol>link_off</Symbol>}
                description={
                  <Trans>Premium from this account stops working here.</Trans>
                }
                disabled={busy()}
                action="chevron"
                onClick={() =>
                  void run(async () => {
                    const status = await api().disconnect();
                    queryClient.setQueryData(QUERY_KEY, {
                      ...query.data,
                      ...status,
                    });
                  })
                }
              >
                <Trans>Disconnect Discord</Trans>
              </CategoryButton>
            </Section>
          )}
        </Match>
      </Switch>

      <Show when={query.data?.plans?.length}>
        <Section
          title={<Trans>Plans</Trans>}
          description={
            <Trans>
              You buy plans on the Murphy website. What each one includes for
              the bot is described there.
            </Trans>
          }
          plain
        >
          <Plans>
            <For each={query.data!.plans}>
              {(plan) => (
                <Plan data-current={plan.id === query.data?.plan || undefined}>
                  <span>{plan.label}</span>
                  <strong>{price(plan)}</strong>
                  <small>
                    <Show
                      when={plan.id === query.data?.plan}
                      fallback={<Trans>per month</Trans>}
                    >
                      <Trans>Your plan</Trans>
                    </Show>
                  </small>
                </Plan>
              )}
            </For>
          </Plans>
        </Section>
      </Show>

      <Show when={BRAND.premiumUrl}>
        <Section>
          <CategoryButton
            action="external"
            icon={<Symbol>storefront</Symbol>}
            onClick={() =>
              window.open(BRAND.premiumUrl, "_blank", "noopener,noreferrer")
            }
            description={<Trans>Opens the Murphy website</Trans>}
          >
            <Trans>Compare or change plans</Trans>
          </CategoryButton>
        </Section>
      </Show>
    </div>
  );
}

const Hero = styled("div", {
  base: {
    marginBlockEnd: "22px",
    padding: "clamp(20px, 4vw, 34px)",
    color: "#fff1e8",
    backgroundColor: "#0b0709",
    backgroundSize: "cover",
    backgroundPosition: "70% 40%",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-xl)",

    "& > span:first-child": { color: "#ffd34d" },
    "& h2": {
      margin: "10px 0 0",
      fontSize: "clamp(1.5rem, 3vw, 2rem)",
      fontWeight: 800,
      letterSpacing: "-0.025em",
      lineHeight: 1.1,
      textWrap: "balance",
    },
    "& p": { margin: "8px 0 0", maxWidth: "48ch", color: "#ffd0c2" },
    "& button": { gap: "8px", marginTop: "18px" },
  },
});

const Perks = styled("ul", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "10px 18px",
    margin: 0,
    padding: 0,
    listStyle: "none",

    "& li": { display: "flex", gap: "10px", alignItems: "center" },
    "& li > span:first-child": { color: "var(--md-sys-color-primary)" },
  },
});

const Plans = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
  },
});

const Plan = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    padding: "16px",
    border: "1px solid var(--md-sys-color-outline-variant)",
    borderRadius: "var(--borderRadius-li)",
    background: "var(--md-sys-color-surface-container)",

    "& span": { fontWeight: 700 },
    "& strong": {
      fontSize: "1.7rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
    },
    "& small": {
      fontSize: "0.85rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },

    "&[data-current]": {
      borderColor: "var(--md-sys-color-primary)",
      background: "var(--md-sys-color-primary-container)",
    },
  },
});
