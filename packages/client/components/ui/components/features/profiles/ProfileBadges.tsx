import { BiSolidShield } from "solid-icons/bi";
import { Show } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { User, UserBadges } from "@murphy/lib";
import { Symbol } from "@murphy/ui/components/utils/Symbol";
import { styled } from "styled-system/jsx";

import badgeJoke1 from "../../../../../public/assets/badges/amog.svg";
import badgeJoke2 from "../../../../../public/assets/badges/amorbus.svg";
import badgeDeveloper from "../../../../../public/assets/badges/developer.svg";
import badgeEarlyAdopter from "../../../../../public/assets/badges/early_adopter.svg";
import badgeFounder from "../../../../../public/assets/badges/founder.svg";
import badgeModeration from "../../../../../public/assets/badges/moderation.svg";
import badgePaw from "../../../../../public/assets/badges/paw.svg";
import badgeSupporter from "../../../../../public/assets/badges/supporter.svg";
import badgeTranslator from "../../../../../public/assets/badges/translator.svg";

export function ProfileBadges(props: { user: User }) {
  const { t } = useLingui();

  return (
    <Show when={props.user.badges}>
      <BadgeRow>
        <Show when={props.user.badges & UserBadges.Founder}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Murphy Chat Founder`,
              },
            }}
            src={badgeFounder}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.Developer}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Murphy Chat Developer`,
              },
            }}
            src={badgeDeveloper}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.Supporter}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Supports Murphy Chat`,
              },
            }}
            src={badgeSupporter}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.ActiveSupporter}>
          <span
            data-premium
            use:floating={{
              tooltip: { placement: "top", content: "Murphy Premium" },
            }}
          >
            <Symbol size={18} fill>
              workspace_premium
            </Symbol>
          </span>
        </Show>
        <Show when={props.user.badges & UserBadges.Translator}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Helped translate Murphy Chat`,
              },
            }}
            src={badgeTranslator}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.EarlyAdopter}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`One of the first 1000 users!`,
              },
            }}
            src={badgeEarlyAdopter}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.PlatformModeration}>
          <span
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Platform Moderator`,
              },
            }}
          >
            <img src={badgeModeration} />
          </span>
        </Show>
        <Show when={props.user.badges & UserBadges.ResponsibleDisclosure}>
          <span
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Responsibly disclosed security issues`,
              },
            }}
          >
            <BiSolidShield />
          </span>
        </Show>
        <Show when={props.user.badges & UserBadges.ReservedRelevantJokeBadge1}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Friendly ghost`,
              },
            }}
            src={badgeJoke1}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.ReservedRelevantJokeBadge2}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: t`Lucky roll`,
              },
            }}
            src={badgeJoke2}
          />
        </Show>
        <Show when={props.user.badges & UserBadges.Paw}>
          <img
            use:floating={{
              tooltip: {
                placement: "top",
                content: "🦊",
              },
            }}
            src={badgePaw}
          />
        </Show>
      </BadgeRow>
    </Show>
  );
}

const BadgeRow = styled("div", {
  base: {
    gap: "6px",
    display: "flex",
    flexWrap: "wrap",
    padding: "8px 12px 0",

    "& img, & svg": {
      width: "28px",
      height: "28px",
      aspectRatio: "1/1",
    },

    "& [data-premium]": {
      display: "grid",
      placeItems: "center",
      width: "28px",
      height: "28px",
      borderRadius: "50%",
      color: "#ffd34d",
      background: "#0b0709",
    },
  },
});
