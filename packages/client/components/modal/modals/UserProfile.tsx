import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { Dialog, DialogProps, Profile, ProfileArt } from "@murphy/ui";

import { useModals } from "..";
import { Modals } from "../types";

export function UserProfileModal(
  props: DialogProps & Modals & { type: "user_profile" },
) {
  const { openModal } = useModals();

  const query = useQuery(() => ({
    queryKey: ["profile", props.user.id],
    queryFn: () => props.user.fetchProfile(),
  }));

  return (
    <Dialog
      show={props.show}
      onClose={props.onClose}
      minWidth={460}
      padding={8}
    >
      <Stack>
        <Profile.Banner
          user={props.user}
          member={props.member}
          bannerUrl={query.data?.animatedBannerURL}
          onClick={
            query.data?.banner
              ? () =>
                  openModal({ type: "image_viewer", file: query.data!.banner! })
              : undefined
          }
          onClickAvatar={(e) => {
            e.stopPropagation();

            if (props.user.avatar) {
              openModal({ type: "image_viewer", file: props.user.avatar });
            }
          }}
        >
          <Profile.Actions
            user={props.user}
            member={props.member}
            onClose={props.onClose}
          />
        </Profile.Banner>
        <Profile.Bio content={query.data?.content} full />
        <Profile.Roles member={props.member} />
        <Profile.Mutuals user={props.user} member={props.member} />
        <Profile.Joined user={props.user} member={props.member} />
        <ProfileArt look={{ effect: props.user.look?.effect }} />
      </Stack>
    </Dialog>
  );
}

const Stack = styled("div", {
  base: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "4px",
  },
});
