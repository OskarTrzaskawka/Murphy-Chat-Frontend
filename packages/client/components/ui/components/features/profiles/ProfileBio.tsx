import { Trans } from "@lingui/solid/macro";
import { Show } from "solid-js";

import { styled } from "styled-system/jsx";

import { Markdown } from "@murphy/markdown";

import { Ripple, typography } from "../../design";

import { ProfileCard } from "./ProfileCard";

interface Props {
  full?: boolean;
  content?: string;
  onClick?: () => void;
}

/**
 * Profile biography
 */
export function ProfileBio(props: Props) {
  return (
    <Show when={props.content}>
      <ProfileCard
        onClick={props.onClick}
        isLink={typeof props.onClick !== "undefined"}
        short={!props.full}
      >
        <Show when={props.onClick}>
          <Ripple />
        </Show>

        <h3>
          <Trans>About me</Trans>
        </h3>

        <Bio>
          <Markdown content={props.content} />
        </Bio>
      </ProfileCard>
    </Show>
  );
}

const Bio = styled("span", {
  base: {
    ...typography.raw({ class: "_messages" }),
    userSelect: "text",
  },
});
