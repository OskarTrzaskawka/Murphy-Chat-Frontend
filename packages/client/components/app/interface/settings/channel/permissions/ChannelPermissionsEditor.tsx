import { Trans, useLingui } from "@lingui/solid/macro";
import { API, Channel, Server } from "@murphy/lib";
import { Button, Text } from "@murphy/ui";
import { For, Match, Show, Switch } from "solid-js";
import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";
import { usePermissionList } from "./permissionList";
import {
  ChannelPermissionOverride,
  ChannelPermissionToggle,
} from "./PermissionRow";
import { usePermissionValues } from "./permissionValues";

export type Props = (
  | { type: "server_default"; context: Server }
  | { type: "server_role"; context: Server; roleId: string }
  | { type: "channel_default"; context: Channel }
  | { type: "channel_role"; context: Channel; roleId: string }
  | { type: "group"; context: Channel }
) & {
  additionalActions?: {
    isDirty: () => boolean;
    isPending: () => boolean;
    canSave: () => boolean;
    save: () => Promise<boolean>;
    reset: () => void;
  };
  saveLabel?: string;

  /**
   * Show the permissions without allowing any changes
   */
  readOnly?: boolean;
};

export type Context = API.Channel["channel_type"] | "Server";

/**
 * Generic editor for any channel permissions
 */
export function ChannelPermissionsEditor(props: Props) {
  const { t } = useLingui();
  const { context, value, setValue, hasChanges, savePending, reset, save } =
    usePermissionValues(props);

  const { Permissions, description } = usePermissionList({ context });

  return (
    <div
      class={css({
        display: "flex",
        flexDirection: "column",
        gap: "var(--gap-lg)",
      })}
    >
      <For each={Permissions}>
        {(entry) => (
          <Show when={description(entry)}>
            <Show when={entry.heading}>
              <span
                class={css({
                  marginTop: "var(--gap-lg)",
                  marginBottom: "var(--gap-sm)",
                })}
              >
                <Text class="label">{entry.heading}</Text>
              </span>
            </Show>

            <Switch
              fallback={
                <ChannelPermissionToggle
                  key={entry.key}
                  title={entry.title}
                  description={description(entry) as string}
                  value={(value()[0] & entry.value) == entry.value}
                  onChange={() =>
                    setValue((v) => [v[0] ^ BigInt(entry.value), v[1]])
                  }
                  havePermission={
                    !props.readOnly &&
                    (props.context.permission & entry.value) === entry.value
                  }
                />
              }
            >
              <Match
                when={[
                  "channel_default",
                  "channel_role",
                  "server_role",
                ].includes(props.type)}
              >
                <ChannelPermissionOverride
                  key={entry.key}
                  title={entry.title}
                  description={description(entry) as string}
                  value={
                    (value()[0] & entry.value) == entry.value
                      ? "allow"
                      : (value()[1] & entry.value) == entry.value
                        ? "deny"
                        : "neutral"
                  }
                  onChange={(target) => {
                    let allow = value()[0] & ~entry.value;
                    let deny = value()[1] & ~entry.value;

                    if (target === "allow") allow |= entry.value;
                    if (target === "deny") deny |= entry.value;

                    setValue([allow, deny]);
                  }}
                  havePermission={
                    !props.readOnly &&
                    (props.context.permission & entry.value) === entry.value
                  }
                />
              </Match>
            </Switch>
          </Show>
        )}
      </For>

      <Show when={!props.readOnly}>
        <StickyPanel>
          <ActionRow>
            <Button
              isDisabled={!hasChanges() || savePending()}
              variant="text"
              size="sm"
              onPress={reset}
            >
              <Trans>Reset</Trans>
            </Button>
            <Button
              isDisabled={
                !hasChanges() ||
                savePending() ||
                (props.additionalActions?.isDirty() &&
                  !props.additionalActions.canSave())
              }
              size="sm"
              onPress={save}
            >
              {savePending()
                ? t`Saving…`
                : (props.saveLabel ?? t`Save permissions`)}
            </Button>
          </ActionRow>
        </StickyPanel>
      </Show>
    </div>
  );
}

const StickyPanel = styled("div", {
  base: {
    position: "sticky",
    width: "100%",
    padding: "var(--gap-md)",
    bottom: "var(--gap-lg)",
    borderRadius: "var(--borderRadius-xl)",
    background: "var(--md-sys-color-surface-container)",
  },
});

const ActionRow = styled("div", {
  base: {
    width: "100%",
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "var(--gap-md)",
  },
});
