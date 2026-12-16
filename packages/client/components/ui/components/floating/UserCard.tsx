import { useQuery } from "@tanstack/solid-query";
import { JSX, onMount, Show } from "solid-js";
import { cva } from "styled-system/css";
import { styled } from "styled-system/jsx";

import { useDevice } from "@murphy/common";
import { lookColours } from "@murphy/common/lib/look";
import type { UserLook } from "@murphy/lib";
import { useModals } from "@murphy/modal";

import { Profile, ProfileArt } from "../features";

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
 * Background with the colours somebody chose, kept dark enough to read on
 */
function cardColours(look?: UserLook): JSX.CSSProperties {
  if (!look?.colours?.length) return {};
  const tint = (colour: string) =>
    `color-mix(in srgb, ${colour} 22%, var(--md-sys-color-surface-container-low))`;
  const [first, second] = lookColours(look);
  return {
    background: `linear-gradient(160deg, ${tint(first)}, ${tint(second)})`,
  };
}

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
      <Frame>
        <div
          use:invisibleScrollable={{ class: base() }}
          style={cardColours(props.user.look)}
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
        <ProfileArt look={props.user.look} />
      </Frame>
    </Show>
  );
}

/** Holds the profile and what is drawn over it */
const Frame = styled("div", {
  base: { position: "relative", borderRadius: "var(--borderRadius-xl)" },
});

const Stack = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "10px",
  },
});
