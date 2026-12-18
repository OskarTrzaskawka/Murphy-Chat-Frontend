import { useNavigate } from "@solidjs/router";
import { Show } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useDevice } from "@murphy/common";
import { useInstance } from "@murphy/instance";
import { useModals } from "@murphy/modal";
import { useVoice } from "@murphy/rtc";
import { useClips } from "@murphy/rtc/useClips";
import { useState } from "@murphy/state";
import { Button, IconButton } from "@murphy/ui/components/design";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

export function VoiceCallCardActions(props: { size: "xs" | "sm" }) {
  const voice = useVoice();
  const state = useState();
  const navigate = useNavigate();
  const { t } = useLingui();
  const { limits } = useInstance();
  const { openModal } = useModals();
  const { isMobile } = useDevice();
  const clips = useClips(voice);

  return (
    <Actions>
      <Show when={props.size === "xs"}>
        <IconButton
          variant="standard"
          size={props.size}
          onPress={() => {
            navigate(voice.channel()?.path ?? "");
            state.appDrawer()?.setShown(true);
          }}
          use:floating={{
            tooltip: {
              placement: "top",
              content: t`Return to voice channel`,
            },
          }}
        >
          <Symbol>arrow_top_left</Symbol>
        </IconButton>
      </Show>
      <Show when={props.size !== "xs" && voice.layout() === "collapsed"}>
        <IconButton
          variant="standard"
          size={props.size}
          onPress={() => voice.toggleLayout("collapsed")}
          use:floating={{
            tooltip: {
              placement: "top",
              content: t`Restore call window`,
            },
          }}
        >
          <Symbol>unfold_more</Symbol>
        </IconButton>
      </Show>
      <IconButton
        size={props.size}
        variant="filled"
        selected={voice.microphone()}
        onPress={() => voice.toggleMute()}
        use:floating={{
          tooltip: {
            placement: "top",
            content: voice.speakingPermission
              ? voice.microphone()
                ? t`Mute`
                : t`Unmute`
              : t`Missing permission`,
          },
        }}
        isDisabled={!voice.speakingPermission}
      >
        <Show when={voice.microphone()} fallback={<Symbol>mic_off</Symbol>}>
          <Symbol>mic</Symbol>
        </Show>
      </IconButton>
      <IconButton
        size={props.size}
        variant="filled"
        selected={voice.deafen() || !voice.listenPermission}
        onPress={() => voice.toggleDeafen()}
        use:floating={{
          tooltip: {
            placement: "top",
            content: voice.listenPermission
              ? voice.deafen()
                ? t`Undeafen`
                : t`Deafen`
              : t`Missing permission`,
          },
        }}
        isDisabled={!voice.listenPermission}
      >
        <Show
          when={voice.deafen() || !voice.listenPermission}
          fallback={<Symbol>headphones</Symbol>}
        >
          <Symbol>headset_off</Symbol>
        </Show>
      </IconButton>
      <IconButton
        size={props.size}
        selected={limits().video && voice.video()}
        variant="filled"
        onPress={() => {
          if (limits().video) voice.toggleCamera();
        }}
        use:floating={{
          tooltip: {
            placement: "top",
            content: limits().video
              ? voice.video()
                ? t`Stop camera`
                : t`Start camera`
              : t`Coming soon! 👀`,
          },
        }}
        isDisabled={!limits().video}
      >
        <Symbol>camera_video</Symbol>
      </IconButton>
      <IconButton
        size={props.size}
        variant="filled"
        selected={limits().video && voice.screenshare()}
        onPress={() => {
          if (limits().video) voice.toggleScreenshare();
        }}
        use:floating={{
          tooltip: {
            placement: "top",
            content: limits().video
              ? voice.screenshare()
                ? t`Stop sharing`
                : t`Share screen`
              : t`Coming soon! 👀`,
          },
        }}
        isDisabled={!limits().video}
      >
        <Show
          when={!limits().video || voice.screenshare()}
          fallback={<Symbol>stop_screen_share</Symbol>}
        >
          <Symbol>screen_share</Symbol>
        </Show>
      </IconButton>
      <Show when={props.size !== "xs" && clips.canClip() && !isMobile}>
        <IconButton
          size={props.size}
          variant="filled"
          selected={clips.isClipping()}
          onPress={() =>
            void (clips.isClipping() ? clips.save() : clips.start())
          }
          use:floating={{
            tooltip: {
              placement: "top",
              content: clips.isClipping()
                ? t`Save the last 30 seconds`
                : t`Clips: remember the last 30 seconds of a game`,
            },
          }}
        >
          <Symbol>movie</Symbol>
        </IconButton>
      </Show>
      <Show when={props.size !== "xs" && voice.channel()?.serverId}>
        <IconButton
          size={props.size}
          variant="filled"
          onPress={() =>
            openModal({ type: "soundboard", channel: voice.channel()! })
          }
          use:floating={{
            tooltip: { placement: "top", content: t`Sounds` },
          }}
        >
          <Symbol>music_note</Symbol>
        </IconButton>
      </Show>
      <Button
        size={props.size}
        variant="_error"
        onPress={() => voice.disconnect()}
        use:floating={{
          tooltip: {
            placement: "top",
            content: t`End call`,
          },
        }}
      >
        <Symbol>call_end</Symbol>
      </Button>
    </Actions>
  );
}

const Actions = styled("div", {
  base: {
    flexShrink: 0,
    gap: "var(--gap-md)",
    padding: "var(--gap-md)",
    zIndex: 2,

    display: "flex",
    width: "fit-content",
    justifyContent: "center",
    alignSelf: "center",

    borderRadius: "var(--borderRadius-full)",
    background: "var(--md-sys-color-surface-container-low)",
  },
});
