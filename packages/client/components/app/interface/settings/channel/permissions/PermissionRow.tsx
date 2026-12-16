import { Checkbox, Text, Switch as UiSwitch } from "@murphy/ui";
import { typography } from "@murphy/ui/components/design/Text";
import { css } from "styled-system/css";
import { styled } from "styled-system/jsx";

const PermissionDescription = styled("span", {
  base: {
    ...typography.raw({ class: "label", size: "large" }),
    color: "var(--md-sys-color-on-surface-variant)",
  },
});

export function ChannelPermissionToggle(props: {
  key: string;
  title: string;
  description: string;

  value: boolean;
  onChange: (value: boolean) => void;

  havePermission: boolean;
}) {
  return (
    <Checkbox
      name={props.key}
      checked={props.value}
      onChange={(event) => props.onChange(event.currentTarget.checked)}
      disabled={!props.havePermission}
    >
      <div
        class={css({
          marginStart: "var(--gap-md)",
          display: "flex",
          flexDirection: "column",
        })}
      >
        <Text class="title" size="medium">
          {props.title}
        </Text>
        <PermissionDescription>{props.description}</PermissionDescription>
      </div>
    </Checkbox>
  );
}

export function ChannelPermissionOverride(props: {
  key: string;
  title: string;
  description: string;

  value: "allow" | "deny" | "neutral";
  onChange: (value: "allow" | "deny" | "neutral") => void;

  havePermission: boolean;
}) {
  return (
    <div
      class={css({
        gap: "var(--gap-md)",
        display: "flex",
      })}
    >
      <div
        class={css({
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        })}
      >
        <Text class="title" size="medium">
          {props.title}
        </Text>
        <PermissionDescription>{props.description}</PermissionDescription>
      </div>
      <UiSwitch.Override
        disabled={!props.havePermission}
        value={props.value}
        onChange={props.onChange}
      />
    </div>
  );
}
