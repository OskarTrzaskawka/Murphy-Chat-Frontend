import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { frameName } from "@murphy/common/lib/decorations";
import {
  type LookPart,
  COLOUR_PAIRS,
  LOOK,
  lookColours,
} from "@murphy/common/lib/look";
import { type ThemeName, themeName } from "@murphy/common/lib/themes";
import type { UserLook } from "@murphy/lib";
import { hasPremium } from "@murphy/lib/premium";
import { useModals } from "@murphy/modal";
import {
  Avatar,
  Button,
  createNameplate,
  ProfileArt,
  StyledName,
  Symbol,
} from "@murphy/ui";

import { useSettingsNavigation } from "../../Settings";
import { Section } from "../../_layout/Section";

/**
 * Colours, avatar frame and name effect, part of Murphy Premium. Everyone can
 * try them out, only saving needs Premium.
 */
export function LookEditor(props: {
  look: UserLook;
  onChange: (look: UserLook) => void;
}) {
  const { t } = useLingui();
  const client = useClient();
  const { showError } = useModals();
  const { navigate } = useSettingsNavigation();

  /** Only one gallery is open at a time, so this never gets long */
  const [open, setOpen] = createSignal<LookPart>();

  const user = () => client().user!;
  const saved = () => user().look ?? {};
  const changed = () =>
    JSON.stringify(normal(props.look)) !== JSON.stringify(normal(saved()));

  const setColour = (index: 0 | 1, colour: string) => {
    const colours = lookColours(props.look);
    colours[index] = colour;
    props.onChange({ ...props.look, colours });
  };

  async function save() {
    const look = normal(props.look);
    try {
      await user().edit(
        Object.values(look).some((part) => part?.length)
          ? { look }
          : { remove: ["Look"] },
      );
    } catch (error) {
      showError(error);
    }
  }

  const heading = (part: LookPart) =>
    ({
      name: t`Name style`,
      font: t`Name font`,
      frame: t`Avatar decoration`,
      effect: t`Profile effect`,
      border: t`Profile frame`,
      plate: t`Nameplate in the member list`,
    })[part];

  /** Effects, frames and nameplates come in sets that fit together */
  const sets = (): Record<ThemeName, string> => ({
    christmas: t`Christmas`,
    winter: t`Winter`,
    halloween: t`Halloween`,
    valentine: t`Love`,
    easter: t`Easter`,
    blossom: t`Cherry blossom`,
    maple: t`Autumn`,
    meadow: t`Meadow`,
    jungle: t`Jungle`,
    ocean: t`Ocean`,
    storm: t`Thunderstorm`,
    flame: t`Phoenix`,
    space: t`Space`,
    royal: t`Royal`,
    dragon: t`Dragon`,
    cat: t`Cats`,
    candy: t`Sweets`,
    neon: t`Neon city`,
    music: t`Music`,
    heaven: t`Heaven`,
  });

  const label = (part: LookPart, option: string): string =>
    (
      ({
        name: {
          solid: t`One colour`,
          gradient: t`Gradient`,
          shine: t`Moving gradient`,
          glow: t`Glow`,
          neon: t`Neon`,
          toon: t`Cartoon`,
        },
        font: {
          wide: t`Wide`,
          tech: t`Tech`,
          script: t`Script`,
          comic: t`Comic`,
          classic: t`Classic`,
          pixel: t`Pixel`,
        },
        frame: {
          santa: t`Christmas`,
          globe: t`Snow globe`,
          frost: t`Winter`,
          dragon: t`Dragon`,
          aquarium: t`Aquarium`,
          octopus: t`Octopus`,
          meadow: t`Meadow`,
          maple: t`Autumn maple`,
          blossom: t`Cherry blossom`,
          storm: t`Thunderstorm`,
          flame: t`Flames`,
          planets: t`Planets`,
          headphones: t`Headphones`,
          wings: t`Wings`,
          crown: t`Crown`,
          cat: t`Cat`,
          witch: t`Halloween`,
          candy: t`Sweets`,
          jungle: t`Jungle`,
          hearts: t`Hearts`,
        },
        effect: sets(),
        border: sets(),
        plate: sets(),
      }) as Record<LookPart, Record<string, string>>
    )[part][option];

  /** What is chosen, under the name it has today */
  const chosen = (part: LookPart) => {
    const name = props.look[part];
    if (!name) return;
    if (part === "frame") return frameName(name);
    return ["effect", "border", "plate"].includes(part)
      ? themeName(name)
      : name;
  };

  /** What an option looks like, without an option the picture is plain */
  const picture = (part: LookPart, option?: string) => {
    const look = () => ({ ...props.look, [part]: option });
    switch (part) {
      case "frame":
        return (
          <Avatar src={user().animatedAvatarURL} size={52} look={look()} live />
        );
      case "name":
      case "font":
        return (
          <b>
            <StyledName look={look()} live>
              {user().displayName}
            </StyledName>
          </b>
        );
      case "plate":
        return (
          <Plate {...createNameplate(() => option, true)}>
            {user().displayName}
          </Plate>
        );
      default:
        return (
          <Card>
            <ProfileArt look={{ [part]: option }} small />
          </Card>
        );
    }
  };

  return (
    <Section
      title={<Trans>Colours and effects</Trans>}
      description={
        <Trans>
          Part of Murphy Premium. You can try them out here for free.
        </Trans>
      }
      plain
    >
      <Stack>
        <Colours>
          <For each={[0, 1] as const}>
            {(index) => (
              <label>
                <input
                  type="color"
                  value={lookColours(props.look)[index]}
                  onInput={(e) => setColour(index, e.currentTarget.value)}
                />
                {index ? t`Second colour` : t`First colour`}
              </label>
            )}
          </For>
          <Pairs>
            <For each={COLOUR_PAIRS}>
              {(pair) => (
                <button
                  type="button"
                  aria-label={pair.join(" ")}
                  aria-pressed={lookColours(props.look).join() === pair.join()}
                  style={{
                    background: `linear-gradient(120deg, ${pair[0]}, ${pair[1]})`,
                  }}
                  onClick={() =>
                    props.onChange({ ...props.look, colours: [...pair] })
                  }
                />
              )}
            </For>
          </Pairs>
        </Colours>

        <Menu>
          <For
            each={
              ["frame", "effect", "border", "plate", "name", "font"] as const
            }
          >
            {(part) => (
              <MenuItem
                type="button"
                aria-expanded={open() === part}
                onClick={() => setOpen(open() === part ? undefined : part)}
              >
                <span>
                  <strong>{heading(part)}</strong>
                  <small>
                    {chosen(part) ? (
                      label(part, chosen(part)!)
                    ) : (
                      <Trans>None</Trans>
                    )}
                  </small>
                </span>
                <Symbol>
                  {open() === part
                    ? "keyboard_arrow_up"
                    : "keyboard_arrow_down"}
                </Symbol>
              </MenuItem>
            )}
          </For>
        </Menu>

        <Show when={open()} keyed>
          {(part) => (
            <Choices>
              <Choice
                type="button"
                aria-pressed={!props.look[part]}
                onClick={() =>
                  props.onChange({ ...props.look, [part]: undefined })
                }
              >
                {picture(part)}
                <Trans>None</Trans>
              </Choice>
              <For each={LOOK[part] as readonly string[]}>
                {(option) => (
                  <Choice
                    type="button"
                    aria-pressed={chosen(part) === option}
                    onClick={() =>
                      props.onChange({ ...props.look, [part]: option })
                    }
                  >
                    {picture(part, option)}
                    {label(part, option)}
                  </Choice>
                )}
              </For>
            </Choices>
          )}
        </Show>

        <Buttons>
          <Show
            when={hasPremium(client())}
            fallback={
              <Button onPress={() => navigate("premium")}>
                <Trans>See Murphy Premium</Trans>
              </Button>
            }
          >
            <Button isDisabled={!changed()} onPress={save}>
              <Trans>Save</Trans>
            </Button>
          </Show>
          <Button
            variant="text"
            isDisabled={!changed()}
            onPress={() => props.onChange(saved())}
          >
            <Trans>Reset</Trans>
          </Button>
        </Buttons>
      </Stack>
    </Section>
  );
}

const normal = (look: UserLook) => ({
  colours: [...(look.colours ?? [])],
  ...Object.fromEntries(
    (Object.keys(LOOK) as LookPart[]).map((part) => [
      part,
      look[part] || undefined,
    ]),
  ),
});

const Stack = styled("div", {
  base: { display: "flex", flexDirection: "column", gap: "12px" },
});

const Colours = styled("div", {
  base: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px 24px",

    "& label": {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      cursor: "pointer",
    },
    "& input": {
      width: "44px",
      height: "34px",
      padding: "2px",
      cursor: "pointer",
      border: "1px solid var(--md-sys-color-outline-variant)",
      borderRadius: "10px",
      background: "transparent",
    },
  },
});

const Pairs = styled("div", {
  base: {
    display: "flex",
    gap: "8px",

    "& button": {
      width: "44px",
      height: "34px",
      cursor: "pointer",
      borderRadius: "10px",
      border: "2px solid transparent",
    },
    "& button[aria-pressed=true]": { borderColor: "#fff" },
  },
});

const Card = styled("span", {
  base: {
    position: "relative",
    display: "block",
    width: "72px",
    height: "72px",
    margin: "4px",
    borderRadius: "12px",
    background: "var(--md-sys-color-surface-container-lowest)",
  },
});

const Plate = styled("span", {
  base: {
    display: "block",
    width: "100%",
    padding: "9px 8px",
    overflow: "hidden",
    textAlign: "start",
    textOverflow: "ellipsis",
    fontWeight: 600,
  },
});

const Menu = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "8px",
  },
});

const MenuItem = styled("button", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
    padding: "12px 14px",
    font: "inherit",
    textAlign: "start",
    cursor: "pointer",
    color: "var(--md-sys-color-on-surface)",
    borderRadius: "var(--borderRadius-lg)",
    border: "2px solid transparent",
    background: "var(--md-sys-color-surface-container)",

    "&[aria-expanded=true]": { borderColor: "var(--md-sys-color-primary)" },
    "& > span:first-child": { display: "grid" },
    "& small": { color: "var(--md-sys-color-on-surface-variant)" },
  },
});

const Choices = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
    gap: "8px",
  },
});

const Choice = styled("button", {
  base: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "14px",
    minWidth: 0,
    padding: "22px 8px 10px",
    font: "inherit",
    fontSize: "0.85rem",
    cursor: "pointer",
    overflow: "hidden",
    color: "var(--md-sys-color-on-surface)",
    borderRadius: "var(--borderRadius-lg)",
    border: "2px solid transparent",
    background: "var(--md-sys-color-surface-container)",

    "&[aria-pressed=true]": { borderColor: "var(--md-sys-color-primary)" },
    "& b": {
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      fontSize: "1rem",
    },
  },
});

const Buttons = styled("div", {
  base: { display: "flex", gap: "8px" },
});
