import { createSignal, For, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";

import { useUser } from "@murphy/client";
import { CustomEmoji, UnicodeEmoji } from "@murphy/markdown/emoji";
import { startsWithPackPUA } from "@murphy/markdown/emoji/UnicodeEmoji";
import { useModals } from "@murphy/modal";
import { useState } from "@murphy/state";
import {
  Avatar,
  Button,
  CategoryButton,
  Column,
  FloatingSelect,
  IconButton,
  isCustomEmoji,
  MenuItem,
  MessageContainer,
  Row,
  Slider2,
  Symbol,
  Text,
  Toggle,
} from "@murphy/ui";
import { CompositionMediaPicker } from "@murphy/ui/components/features/messaging/composition/picker/CompositionMediaPicker";
import {
  FONT_KEYS,
  FONTS,
  Fonts,
  MONOSPACE_FONT_KEYS,
  MONOSPACE_FONTS,
  MonospaceFonts,
} from "@murphy/ui/themes/fonts";

import SDCornerCircular from "../../../../../../public/assets/icons/corner_circular.svg?component-solid";
import SDCornerOther from "../../../../../../public/assets/icons/corner_other.svg?component-solid";
import SDCornerRounded from "../../../../../../public/assets/icons/corner_rounded.svg?component-solid";
import SDCornerSharp from "../../../../../../public/assets/icons/corner_sharp.svg?component-solid";

/**
 * All appearance options for the client
 */
export function AppearanceMenu() {
  const user = useUser();
  const state = useState();
  const { t } = useLingui();
  const [pickerRef, setPickerRef] = createSignal<HTMLDivElement>();
  const { openModal } = useModals();

  function loadFonts() {
    for (const f in FONTS) FONTS[f as Fonts].load();
  }

  function loadMonoFonts() {
    for (const f in MONOSPACE_FONTS)
      MONOSPACE_FONTS[f as MonospaceFonts].load();
  }

  return (
    <Column gap="lg">
      <Column>
        <Text class="title" size="small">
          <Trans>Colours</Trans>
        </Text>

        <Row gap="xs" justify="stretch">
          <Button
            group="connected-start"
            groupActive={state.theme.mode === "light"}
            onPress={() => state.theme.setMode("light")}
          >
            <Trans>Light</Trans>
          </Button>
          <Button
            group="connected"
            groupActive={state.theme.mode === "dark"}
            onPress={() => state.theme.setMode("dark")}
          >
            <Trans>Dark</Trans>
          </Button>
          <Button
            group="connected-end"
            groupActive={state.theme.mode === "system"}
            onPress={() => state.theme.setMode("system")}
          >
            <Trans>System</Trans>
          </Button>
        </Row>

        <Row gap="xs" justify="stretch">
          <Button
            group="connected-start"
            groupActive={state.theme.preset === "murphy"}
            onPress={() => state.theme.setPreset("murphy")}
          >
            Murphy
          </Button>
          <Button
            group="connected-end"
            groupActive={state.theme.preset === "you"}
            onPress={() => state.theme.setPreset("you")}
          >
            <Trans>Custom colour</Trans>
          </Button>
        </Row>

        <Show when={state.theme.preset === "you"}>
          <Row align justify wrap>
            <IconButton
              ref={setPickerRef}
              variant="filled"
              shape="square"
              size="md"
              onPress={() => pickerRef()?.click()}
            >
              <Symbol>palette</Symbol>
            </IconButton>
            <input
              ref={setPickerRef}
              type="color"
              value={state.theme.m3Accent ?? "#ffffff"}
              onInput={(e) => {
                const colour = (e.currentTarget as HTMLInputElement).value;
                state.theme.setM3Accent(colour);
              }}
              style={{
                position: "absolute",
                opacity: 0,
                width: "0px",
                height: "0px",
                padding: 0,
                border: "none",
              }}
            />
            <For
              each={[
                "#FF5733",
                "#ffdc2f",
                "#9bf088",
                "#54ecc1",
                "#549bec",
                "#5470ec",
                "#8C5FD3",
              ]}
            >
              {(colour) => (
                <Button
                  size="md"
                  bg={colour}
                  group="standard"
                  groupActive={state.theme.m3Accent === colour}
                  onPress={() => state.theme.setM3Accent(colour)}
                />
                // <div
                //   class={css({
                //     borderRadius: "var(--borderRadius-full)",
                //     width: "48px",
                //     height: "48px",
                //     cursor: "pointer",
                //   })}
                //   style={{ "background-color": colour }}
                //   onClick={() => state.theme.setM3Accent(colour)}
                // />
              )}
            </For>
            {/* <div
            class={css({
              borderRadius: "var(--borderRadius-full)",
              width: "48px",
              height: "48px",
              cursor: "pointer",
            })}
          >
            <Symbol>colorize</Symbol>
          </div> */}
          </Row>

          {/* TODO: Cursed on mobile; may need to be replaced
          with FloatingSelect / similar on small screens */}
          <Row gap="xs" justify="stretch">
            <Button
              size="xs"
              group="connected-start"
              groupActive={state.theme.m3Contrast.toFixed(1) === "-1.0"}
              onPress={() => state.theme.setM3Contrast(-1.0)}
            >
              <Trans>Reduced</Trans>
            </Button>
            <Button
              size="xs"
              group="connected"
              groupActive={state.theme.m3Contrast.toFixed(1) === "0.0"}
              onPress={() => state.theme.setM3Contrast(0)}
            >
              <Trans>Normal</Trans>
            </Button>
            <Button
              size="xs"
              group="connected"
              groupActive={state.theme.m3Contrast.toFixed(1) === "0.5"}
              onPress={() => state.theme.setM3Contrast(0.5)}
            >
              <Trans>More Contrast</Trans>
            </Button>
            <Button
              size="xs"
              group="connected-end"
              groupActive={state.theme.m3Contrast.toFixed(1) === "1.0"}
              onPress={() => state.theme.setM3Contrast(1.0)}
            >
              <Trans>High Contrast</Trans>
            </Button>
          </Row>

          <Row gap="xs" justify="stretch">
            <Button
              size="xs"
              group="connected-start"
              groupActive={state.theme.m3Variant === "monochrome"}
              onPress={() => state.theme.setM3Variant("monochrome")}
            >
              <Trans>Monochrome</Trans>
            </Button>
            <Button
              size="xs"
              group="connected"
              groupActive={state.theme.m3Variant === "neutral"}
              onPress={() => state.theme.setM3Variant("neutral")}
            >
              <Trans>Neutral</Trans>
            </Button>
            <Button
              size="xs"
              group="connected"
              groupActive={state.theme.m3Variant === "tonal_spot"}
              onPress={() => state.theme.setM3Variant("tonal_spot")}
            >
              <Trans>Tonal Spot</Trans>
            </Button>
            {/* <Button
            size="xs"
            group="connected"
            groupActive={state.theme.m3Variant === "vibrant"}
            onPress={() => state.theme.setM3Variant("vibrant")}
          >
            <Trans>Vibrant</Trans>
          </Button>
          <Button
            size="xs"
            group="connected"
            groupActive={state.theme.m3Variant === "expressive"}
            onPress={() => state.theme.setM3Variant("expressive")}
          >
            <Trans>Expressive</Trans>
          </Button>
          <Button
            size="xs"
            group="connected"
            groupActive={state.theme.m3Variant === "fidelity"}
            onPress={() => state.theme.setM3Variant("fidelity")}
          >
            <Trans>Fidelity</Trans>
          </Button>
          <Button
            size="xs"
            group="connected"
            groupActive={state.theme.m3Variant === "content"}
            onPress={() => state.theme.setM3Variant("content")}
          >
            <Trans>Content</Trans>
          </Button>
          <Button
            size="xs"
            group="connected"
            groupActive={state.theme.m3Variant === "rainbow"}
            onPress={() => state.theme.setM3Variant("rainbow")}
          >
            <Trans>Rainbow</Trans>
          </Button> */}
            <Button
              size="xs"
              group="connected-end"
              groupActive={state.theme.m3Variant === "fruit_salad"}
              onPress={() => state.theme.setM3Variant("fruit_salad")}
            >
              <Trans>Fruit Salad</Trans>
            </Button>
          </Row>
        </Show>
      </Column>

      <Column>
        <Text class="title" size="small">
          <Trans>Display & Text</Trans>
        </Text>

        <CategoryButton.Group>
          <CategoryButton
            icon={<Symbol>density_small</Symbol>}
            description={
              <Trans>Fits more messages on the screen, without pictures.</Trans>
            }
            action={
              <Toggle
                checked={state.settings.getValue("appearance:compact_mode")}
              />
            }
            onClick={() =>
              state.settings.setValue(
                "appearance:compact_mode",
                !state.settings.getValue("appearance:compact_mode"),
              )
            }
          >
            <Trans>Compact messages</Trans>
          </CategoryButton>
          <CategoryButton
            icon={<Symbol>send</Symbol>}
            description={<Trans>On phones it is always there.</Trans>}
            action={
              <Toggle
                checked={state.settings.getValue(
                  "accessibility:show_send_button",
                )}
              />
            }
            onClick={() =>
              state.settings.setValue(
                "accessibility:show_send_button",
                !state.settings.getValue("accessibility:show_send_button"),
              )
            }
          >
            <Trans>Show the send button</Trans>
          </CategoryButton>
          <CategoryButton
            icon={<Symbol>mark_chat_unread</Symbol>}
            description={
              <Trans>Unread private messages appear above your servers.</Trans>
            }
            action={
              <Toggle
                checked={state.settings.getValue(
                  "accessibility:show_unread_conversations",
                )}
              />
            }
            onClick={() =>
              state.settings.setValue(
                "accessibility:show_unread_conversations",
                !state.settings.getValue(
                  "accessibility:show_unread_conversations",
                ),
              )
            }
          >
            <Trans>Unread people on the server bar</Trans>
          </CategoryButton>
          <CompositionMediaPicker
            emojiOnly
            onMessage={() => {}}
            onTextReplacement={(emoji) =>
              (state.favourites.quickReaction = emoji.startsWith(":")
                ? emoji.slice(1, -1)
                : startsWithPackPUA(emoji)
                  ? emoji.slice(1)
                  : emoji)
            }
          >
            {(picker) => (
              <div ref={picker.ref}>
                <CategoryButton
                  icon={<Symbol>touch_app</Symbol>}
                  description={
                    <Trans>
                      What two taps on a message react with on a phone.
                    </Trans>
                  }
                  action={
                    <Show
                      when={isCustomEmoji(state.favourites.quickReaction)}
                      fallback={
                        <UnicodeEmoji emoji={state.favourites.quickReaction} />
                      }
                    >
                      <CustomEmoji id={state.favourites.quickReaction} />
                    </Show>
                  }
                  onClick={() => picker.open("emoji")}
                >
                  <Trans>Quick reaction</Trans>
                </CategoryButton>
              </div>
            )}
          </CompositionMediaPicker>
        </CategoryButton.Group>

        <Preview>
          <MessagePreview>
            <MessageContainer
              avatar={
                <Avatar
                  size={36}
                  src={user()?.animatedAvatarURL}
                  fallback={user()?.displayName}
                />
              }
              timestamp={new Date()}
              username={user()?.displayName}
              pronouns={user()?.pronouns}
              isLink="hide"
            >
              <Trans>Who's joining game night? We start at 8.</Trans>
            </MessageContainer>
            <MessageContainer
              avatar={<Avatar size={36} fallback={"O"} />}
              timestamp={new Date()}
              username={"Ola"}
              isLink="hide"
            >
              <code class={css({ fontFamily: `var(--fonts-monospace)` })}>
                <Trans>I'm in, and this line shows the code font.</Trans>
              </code>
            </MessageContainer>
          </MessagePreview>
        </Preview>

        <Text class="label">
          <Trans>Message Size</Trans>
        </Text>
        <Slider2
          min={12}
          max={24}
          value={state.theme.messageSize}
          onInput={(event) =>
            (state.theme.messageSize = event.currentTarget.value)
          }
        />
      </Column>

      <Text class="label">
        <Trans>Message Group Spacing</Trans>
      </Text>
      <Slider2
        min={0}
        max={16}
        value={state.theme.messageGroupSpacing}
        onInput={(event) =>
          (state.theme.messageGroupSpacing = event.currentTarget.value)
        }
      />

      <Text class="label">
        <Trans>Profile Picture shape</Trans>
      </Text>
      <Row justify="stretch">
        <Button
          group="standard"
          groupActive={state.theme.avatarRadius === 0}
          onPress={() => (state.theme.avatarRadius = 0)}
        >
          <Row justify align>
            <SDCornerSharp
              class={css({ flex: "none !important" })}
              width={25}
              height={25}
            />
            <Trans>Sharp</Trans>
          </Row>
        </Button>
        <Button
          group="standard"
          groupActive={state.theme.avatarRadius === 15}
          onPress={() => (state.theme.avatarRadius = 15)}
        >
          <Row justify align>
            <SDCornerRounded
              class={css({ flex: "none !important" })}
              width={25}
              height={25}
            />
            <Trans>Rounded</Trans>
          </Row>
        </Button>
        <Button
          group="standard"
          groupActive={state.theme.avatarRadius === 50}
          onPress={() => (state.theme.avatarRadius = 50)}
        >
          <Row justify align>
            <SDCornerCircular
              class={css({ flex: "none !important" })}
              width={25}
              height={25}
            />
            <Trans>Circular</Trans>
          </Row>
        </Button>
        <Button
          group="standard"
          groupActive={
            (state.theme.avatarRadius > 0 && state.theme.avatarRadius < 15) ||
            (state.theme.avatarRadius > 15 && state.theme.avatarRadius < 50)
          }
          onPress={() => openModal({ type: "avatar_radius" })}
        >
          <Row justify align>
            <SDCornerOther
              class={css({ flex: "none !important" })}
              width={25}
              height={25}
            />
            <Trans>Custom</Trans>
          </Row>
        </Button>
      </Row>

      <Text class="label">
        <Trans>Interface Font</Trans>
      </Text>
      <FloatingSelect
        label={t`Interface Font`}
        value={state.theme.interfaceFont}
        onChange={(e) =>
          state.theme.setInterfaceFont(e.currentTarget.value as Fonts)
        }
        onOpened={loadFonts}
      >
        <For each={FONT_KEYS}>
          {(key) => (
            <MenuItem value={key} style={{ "font-family": key }}>
              {key}
            </MenuItem>
          )}
        </For>
      </FloatingSelect>

      <FloatingSelect
        label={t`Monospace Font`}
        value={state.theme.monospaceFont}
        onChange={(e) =>
          state.theme.setMonospaceFont(e.currentTarget.value as MonospaceFonts)
        }
        onOpened={loadMonoFonts}
      >
        <For each={MONOSPACE_FONT_KEYS}>
          {(key) => (
            <MenuItem value={key} style={{ "font-family": key }}>
              {key}
            </MenuItem>
          )}
        </For>
      </FloatingSelect>
    </Column>
  );
}

const Preview = styled("div", {
  base: {
    height: "126px",
    overflow: "hidden",
    borderRadius: "var(--borderRadius-lg)",
    background: "var(--md-sys-color-surface-container-lowest)",
  },
});

const MessagePreview = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    padding: "var(--gap-md)",
    gap: "var(--message-group-spacing)",
  },
});
