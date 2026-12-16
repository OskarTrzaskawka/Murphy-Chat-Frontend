import { For, Show, createMemo } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { ServerMember } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { useModals } from "@murphy/modal";

import { Ripple } from "../../design";

import { ProfileCard } from "./ProfileCard";

export function ProfileRoles(props: { member?: ServerMember }) {
  const { openModal } = useModals();

  const visibleRoles = createMemo(() =>
    props.member
      ? props.member.orderedRoles.filter((r) =>
          props.member?.server ? props.member.server.roles.has(r.id) : true,
        )
      : [],
  );

  function openRoles() {
    openModal({ type: "user_profile_roles", member: props.member! });
  }

  return (
    <Show when={visibleRoles().length}>
      <ProfileCard isLink onClick={openRoles}>
        <Ripple />

        <h3>
          <Trans>Roles</Trans>
        </h3>
        <Chips>
          <For each={visibleRoles().toReversed()}>
            {(role) => (
              <Role>
                <RoleIcon
                  style={{
                    background: role.colour ?? "var(--md-sys-color-outline)",
                  }}
                />
                {role.name}
              </Role>
            )}
          </For>
        </Chips>
      </ProfileCard>
    </Show>
  );
}

const Chips = styled("div", {
  base: { display: "flex", flexWrap: "wrap", gap: "6px" },
});

const Role = styled("span", {
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    maxWidth: "100%",
    padding: "4px 10px",
    fontSize: "0.85rem",
    fontWeight: 600,
    overflowWrap: "anywhere",
    borderRadius: "var(--borderRadius-sm)",
    background: "var(--md-sys-color-surface-container-highest)",
  },
});

const RoleIcon = styled("div", {
  base: {
    width: "8px",
    height: "8px",
    flexShrink: 0,
    borderRadius: "100%",
  },
});
