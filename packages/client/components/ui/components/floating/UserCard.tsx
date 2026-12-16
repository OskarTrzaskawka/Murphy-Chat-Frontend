import { useQuery } from "@tanstack/solid-query";
import { JSX, onMount, Show } from "solid-js";
import { cva } from "styled-system/css";
import { styled } from "styled-system/jsx";

import { useDevice } from "@murphy/common";
import { useModals } from "@murphy/modal";

import { Profile } from "../features";

/**
 * Base element for the card
 */
const base = cva({
  base: {
    // padding: "var(--gap-md)",

    color: "var(--md-sys-color-on-surface)",
    background: "var(--md-sys-color-surface-container-low)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    boxShadow: "var(--md-sys-elevation-4)",

    width: "350px",
    maxHeight: "min(560px, 80vh)",

    borderRadius: "var(--borderRadius-xl)",
  },
});

/**
 * User Card
 */
export function UserCard(
  props: JSX.Directives["floating"]["userCard"] &
    object & { onClose: () => void },
) {
  const { isMobile } = useDevice();
  const { openModal } = useModals();
  const query = useQuery(() => ({
    queryKey: ["profile", props.user.id],
    queryFn: () => props.user.fetchProfile(),
  }));

  function openFull() {
    openModal({ type: "user_profile", user: props.user, member: props.member });
    props.onClose();
  }

  onMount(() => {
    if (isMobile) openFull();
  });

  return (
    <Show when={!isMobile}>
      <div
        use:invisibleScrollable={{ class: base() }}
        on:pointerdown={(e) => {
          e.preventDefault();
        }}
      >
        <Stack>
          <Profile.Banner
            user={props.user}
            member={props.member}
            bannerUrl={query.data?.animatedBannerURL}
            onClick={openFull}
          >
            <Profile.Actions
              user={props.user}
              member={props.member}
              onClose={props.onClose}
            />
          </Profile.Banner>
          <Profile.Bio content={query.data?.content} onClick={openFull} />
          <Profile.Roles member={props.member} />
          <Show when={props.bot}>
            <Profile.Owner bot={props.bot!} />
          </Show>
          <Profile.Joined user={props.user} member={props.member} />
        </Stack>
      </div>
    </Show>
  );
}

const Stack = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "10px",
  },
});
