import { Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { ServerMember, User } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { BRAND } from "@murphy/common/lib/brand";
import { useTime } from "@murphy/i18n";

import { ProfileCard } from "./ProfileCard";

/**
 * When someone joined the app and the server
 */
export function ProfileJoined(props: { user: User; member?: ServerMember }) {
  const dayjs = useTime();

  return (
    <ProfileCard>
      <h3>
        <Trans>Here since</Trans>
      </h3>
      <Dates>
        <dt>{BRAND.name}</dt>
        <dd>{dayjs(props.user.createdAt).format("LL")}</dd>
        <Show when={props.member?.server}>
          <dt>{props.member!.server!.name}</dt>
          <dd>{dayjs(props.member!.joinedAt).format("LL")}</dd>
        </Show>
      </Dates>
    </ProfileCard>
  );
}

const Dates = styled("dl", {
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gap: "2px 12px",
    margin: 0,
    fontSize: "0.92rem",

    "& dt": {
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
    "& dd": { margin: 0, fontWeight: 600 },
  },
});
