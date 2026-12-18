import { createSignal, onMount, Show } from "solid-js";

import { Trans, useLingui } from "@lingui/solid/macro";

import type { DesktopActivityText } from "@murphy/client/DesktopActivity";
import type { NativeVoiceKeys } from "@murphy/rtc";
import { CategoryButton, Column, Toggle } from "@murphy/ui";
import { Symbol } from "@murphy/ui/components/utils/Symbol";

declare type DesktopConfig = {
  firstLaunch: boolean;
  customFrame: boolean;
  minimiseToTray: boolean;
  startMinimisedToTray: boolean;
  spellchecker: boolean;
  hardwareAcceleration: boolean;
  discordRpc: boolean;
  /** Missing in versions before 1.0.5 */
  discordRpcNames?: boolean;
  /** Missing in versions before 1.1.0 */
  overlay?: boolean;
  overlayCorner?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  windowState: {
    isMaximised: boolean;
  };
};

declare global {
  interface Window {
    native: {
      versions: {
        node(): string;
        chrome(): string;
        electron(): string;
        desktop(): string;
      };
      minimise(): void;
      maximise(): void;
      close(): void;
      onceScreenPicker(
        onScreenPick: (
          sources: {
            idx: number;
            name: string;
            isFullScreen: boolean;
            image?: string;
          }[],
        ) => void,
      ): void;
      screenPickerCallback(idx: number, audio: boolean): void;
      isWayland?(): Promise<boolean>;
      voiceKeys?: NativeVoiceKeys;
      /** Say on Discord what somebody is doing */
      setActivity?(activity: DesktopActivityText | null): void;
      /** Window over games, missing in versions before 1.1.0 */
      overlay?: {
        setPeople(
          people: {
            id: string;
            name: string;
            avatar?: string;
            speaking: boolean;
            muted: boolean;
          }[],
        ): void;
        setMessage(message: {
          title: string;
          body: string;
          icon?: string;
        }): void;
      };
      /** Keys that save a clip while a game is open */
      clips?: {
        setActive(active: boolean): void;
        onSave(callback: () => void): () => void;
      };
      /** Follow links that start with murphy:// */
      onNavigate?(callback: (path: string) => void): void;
    };

    desktopConfig: {
      // Desktop config can be undefined when the app just starts
      // Fix landing in for-desktop#352 but this undefined asserts handling it.
      get(): DesktopConfig | undefined;
      set(config: Partial<DesktopConfig>): void;
      getAutostart(): Promise<boolean>;
      setAutostart(value: boolean): Promise<boolean>;
    };
  }
}

/**
 * Desktop Configuration Page
 */
export default function Native() {
  const { t } = useLingui();
  const [autostart, setAutostart] = createSignal(false);
  // Type assertion is here because we can be certain the desktop config is
  // defined by time the user gets to the settings page.
  const [config, setConfig] = createSignal(window.desktopConfig.get()!);

  function set(config: Partial<DesktopConfig>) {
    window.desktopConfig.set(config);
    setConfig((conf) => ({ ...conf, ...config }));
  }

  onMount(async () => {
    const value = await window.desktopConfig.getAutostart();
    setAutostart(value);
  });

  async function toggleAutostart() {
    const newValue = !autostart();
    const savedValue = await window.desktopConfig.setAutostart(newValue);
    setAutostart(savedValue);
  }

  const toggles: Partial<Record<keyof DesktopConfig, () => void>> = {
    minimiseToTray: () => set({ minimiseToTray: !config().minimiseToTray }),
    startMinimisedToTray: () =>
      set({ startMinimisedToTray: !config().startMinimisedToTray }),
    customFrame: () => set({ customFrame: !config().customFrame }),
    overlay: () => set({ overlay: !config().overlay }),
    discordRpc: () => set({ discordRpc: !config().discordRpc }),
    discordRpcNames: () => set({ discordRpcNames: !config().discordRpcNames }),
    spellchecker: () => set({ spellchecker: !config().spellchecker }),
    hardwareAcceleration: () =>
      set({ hardwareAcceleration: !config().hardwareAcceleration }),
  };

  function CheckboxButton<K extends keyof Omit<DesktopConfig, "windowState">>(
    key: K,
    icon: string,
    label: string,
    description: string,
  ) {
    return (
      <CategoryButton
        action={<Toggle checked={!!config()[key]} />}
        onClick={toggles[key]}
        icon={<Symbol>{icon}</Symbol>}
        description={description}
      >
        {label}
      </CategoryButton>
    );
  }

  return (
    <Column gap="lg">
      <CategoryButton.Group>
        <CategoryButton
          action={<Toggle checked={autostart()} />}
          onClick={toggleAutostart}
          icon={<Symbol>exit_to_app</Symbol>}
          description={
            <Trans>Launch Murphy Chat when you log into your computer.</Trans>
          }
        >
          <Trans>Start with Computer</Trans>
        </CategoryButton>
        {autostart() &&
          CheckboxButton(
            "startMinimisedToTray",
            "minimize",
            t`Start Minimised to Tray`,
            t`Murphy Chat will start in the system tray.`,
          )}
        {CheckboxButton(
          "minimiseToTray",
          "cancel_presentation",
          t`Minimise to Tray`,
          t`Instead of closing, Murphy Chat will hide in your tray.`,
        )}
        {CheckboxButton(
          "customFrame",
          "web_asset",
          t`Custom window frame`,
          t`Let Murphy Chat use its own custom titlebar.`,
        )}
      </CategoryButton.Group>

      <Show when={window.native.overlay}>
        <CategoryButton.Group>
          {CheckboxButton(
            "overlay",
            "picture_in_picture",
            t`Overlay in games`,
            t`During a call you see who is speaking, and new messages, over your game. Doesn't work in exclusive fullscreen, choose borderless window in the game.`,
          )}
          <Show when={config().overlay}>
            <CategoryButton.Select
              icon={<Symbol>grid_view</Symbol>}
              title={<Trans>Where the overlay is</Trans>}
              options={{
                "top-left": { title: <Trans>Top left</Trans> },
                "top-right": { title: <Trans>Top right</Trans> },
                "bottom-left": { title: <Trans>Bottom left</Trans> },
                "bottom-right": { title: <Trans>Bottom right</Trans> },
              }}
              value={config().overlayCorner ?? "top-left"}
              onUpdate={(overlayCorner) => set({ overlayCorner })}
            />
          </Show>
        </CategoryButton.Group>
      </Show>

      <CategoryButton.Group>
        {CheckboxButton(
          "discordRpc",
          "groups_2",
          t`Discord RPC`,
          t`Show what you are doing here in your Discord activity.`,
        )}
        {config().discordRpc &&
          window.native.setActivity &&
          CheckboxButton(
            "discordRpcNames",
            "badge",
            t`Show names on Discord`,
            t`Everyone who sees your Discord profile can then read who you are writing with and on which server.`,
          )}
        {CheckboxButton(
          "spellchecker",
          "spellcheck",
          t`Spellchecker`,
          t`Show corrections and suggestions as you type.`,
        )}
        {CheckboxButton(
          "hardwareAcceleration",
          "speed",
          t`Hardware Acceleration`,
          t`Use the graphics card to improve performance.`,
        )}
      </CategoryButton.Group>

      <CategoryButton.Group>
        <CategoryButton
          icon={<Symbol>desktop_windows</Symbol>}
          description={
            <>
              <Trans>Version:</Trans> {window.native.versions.desktop()}
            </>
          }
        >
          <Trans>Murphy Chat for Desktop</Trans>
        </CategoryButton>
      </CategoryButton.Group>
    </Column>
  );
}
