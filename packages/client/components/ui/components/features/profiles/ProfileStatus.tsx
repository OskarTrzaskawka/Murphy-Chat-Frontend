import { Show } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { User } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { typography } from "../../design";

export function ProfileStatus(props: { user: User }) {
  const { t } = useLingui();

  return (
    <Show when={props.user.status?.text}>
      <Status>
        {props.user.statusMessage((s) =>
          s === "Online"
            ? t`Online`
            : s === "Busy"
              ? t`Busy`
              : s === "Focus"
                ? t`Focus`
                : s === "Idle"
                  ? t`Idle`
                  : t`Offline`,
        )}
      </Status>
    </Show>
  );
}

const Status = styled("span", {
  base: {
    ...typography.raw(),
    display: "block",
    margin: "10px 12px 0",
    padding: "8px 12px",
    width: "fit-content",
    maxWidth: "100%",
    userSelect: "text",
    overflowWrap: "anywhere",
    borderRadius: "4px 14px 14px 14px",
    background: "var(--md-sys-color-surface-container-high)",
  },
});
