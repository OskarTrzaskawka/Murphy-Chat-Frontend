import { createSignal, JSX, Match, Show, Switch } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useSound, useUser } from "@murphy/client";
import { TextWithEmoji } from "@murphy/markdown";
import { useModals } from "@murphy/modal";
import { useNavigate } from "@murphy/routing";
import { useVoice } from "@murphy/rtc";
import { useState } from "@murphy/state";
import {
  Avatar,
  IconButton,
  OverflowingText,
  StyledName,
  Symbol,
  UserStatus,
} from "@murphy/ui";

import { UserMenu } from "./servers/UserMenu";

/**
 * Bottom of the sidebar: the current call, your status, microphone and settings
 */
export function UserPanel() {
  const { t } = useLingui();
  const user = useUser();
  const state = useState();
  const voice = useVoice();
  const sound = useSound();
  const navigate = useNavigate();
  const { openModal } = useModals();
  const [anchor, setAnchor] = createSignal<HTMLDivElement>();

  const micOff = () => !state.voice.micOn || state.voice.deafen;

  // Outside of a call these choose how you'll join the next one
  function toggleMicrophone() {
    if (voice.room()) return void voice.toggleMute();
    if (state.voice.deafen) {
      state.voice.deafen = false;
      state.voice.micOn = true;
    } else state.voice.micOn = !state.voice.micOn;
    sound.playSound(state.voice.micOn ? "unmute" : "mute");
  }

  function toggleSound() {
    if (voice.room()) return void voice.toggleDeafen();
    state.voice.deafen = !state.voice.deafen;
    sound.playSound(state.voice.deafen ? "deafen" : "undeafen");
  }

  const presence = () => {
    switch (user()?.presence) {
      case "Online":
        return t`Online`;
      case "Idle":
        return t`Idle`;
      case "Focus":
        return t`Focus`;
      case "Busy":
        return t`Do Not Disturb`;
      default:
        return t`Invisible`;
    }
  };

  return (
    <Base>
      <Show when={voice.channel()}>
        {(channel) => (
          <Call>
            <Symbol size={22}>graphic_eq</Symbol>
            <button type="button" onClick={() => navigate(channel().path)}>
              <strong>
                <Switch fallback={<Trans>Connecting</Trans>}>
                  <Match when={voice.state() === "CONNECTED"}>
                    <Trans>Connected to voice</Trans>
                  </Match>
                  <Match when={voice.state() === "RECONNECTING"}>
                    <Trans>Reconnecting</Trans>
                  </Match>
                </Switch>
              </strong>
              <OverflowingText>
                <TextWithEmoji
                  content={
                    channel().recipient?.displayName ?? channel().name ?? ""
                  }
                />
              </OverflowingText>
            </button>
            <PanelButton
              label={t`End call`}
              onPress={() => voice.disconnect()}
              off
            >
              call_end
            </PanelButton>
          </Call>
        )}
      </Show>
      <Row>
        <Person
          ref={setAnchor}
          role="button"
          tabIndex={0}
          aria-label={t`Change your status`}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            e.currentTarget.click();
          }}
        >
          <Avatar
            size={36}
            src={user()?.avatarURL}
            look={user()?.look}
            holepunch="bottom-right"
            overlay={<UserStatus.Graphic status={user()?.presence} />}
          />
          <div>
            <strong>
              <StyledName look={user()?.look}>{user()?.displayName}</StyledName>
            </strong>
            <span>
              <Show when={user()?.status?.text} fallback={presence()}>
                {(text) => <TextWithEmoji content={text()} />}
              </Show>
            </span>
          </div>
        </Person>
        <UserMenu anchor={anchor} placement="top-start" />
        <PanelButton
          label={micOff() ? t`Unmute` : t`Mute`}
          onPress={toggleMicrophone}
          off={micOff()}
        >
          {micOff() ? "mic_off" : "mic"}
        </PanelButton>
        <PanelButton
          label={state.voice.deafen ? t`Undeafen` : t`Deafen`}
          onPress={toggleSound}
          off={state.voice.deafen}
        >
          {state.voice.deafen ? "headset_off" : "headphones"}
        </PanelButton>
        <PanelButton
          label={t`Settings`}
          onPress={() => openModal({ type: "settings", config: "user" })}
        >
          settings
        </PanelButton>
      </Row>
    </Base>
  );
}

function PanelButton(props: {
  label: string;
  onPress: () => void;
  off?: boolean;
  children: JSX.Element;
}) {
  return (
    <IconButton
      size="xs"
      variant="standard"
      aria-label={props.label}
      onPress={props.onPress}
      use:floating={{ tooltip: { placement: "top", content: props.label } }}
    >
      <Symbol
        size={20}
        color={props.off ? "var(--md-sys-color-error)" : undefined}
      >
        {props.children}
      </Symbol>
    </IconButton>
  );
}

const Base = styled("div", {
  base: {
    flexShrink: 0,
    margin: "auto 8px 8px",
    padding: "5px",
    borderRadius: "var(--borderRadius-lg)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    background: "var(--md-sys-color-surface-container-high)",
  },
});

const Row = styled("div", {
  base: { display: "flex", alignItems: "center" },
});

const Person = styled("div", {
  base: {
    flexGrow: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "4px",
    cursor: "pointer",
    userSelect: "none",
    borderRadius: "var(--borderRadius-md)",

    _hover: { background: "var(--md-sys-color-surface-container-highest)" },
    _focusVisible: { outline: "2px solid var(--md-sys-color-primary)" },

    "& > div:last-child": {
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      lineHeight: 1.25,
    },
    "& strong, & span": {
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
    "& strong": { fontSize: "0.92rem", fontWeight: 700 },
    "& span": {
      fontSize: "0.8rem",
      color: "var(--md-sys-color-on-surface-variant)",
    },
  },
});

const Call = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "4px 4px 8px 8px",
    marginBlockEnd: "4px",
    borderBlockEnd: "1px solid var(--md-sys-color-outline-variant)",
    color: "var(--brand-presence-online)",

    "& > button:nth-child(2)": {
      flexGrow: 1,
      minWidth: 0,
      padding: 0,
      border: "none",
      font: "inherit",
      fontSize: "0.82rem",
      textAlign: "start",
      cursor: "pointer",
      background: "transparent",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& strong": {
      display: "block",
      fontSize: "0.9rem",
      color: "var(--brand-presence-online)",
    },
  },
});
