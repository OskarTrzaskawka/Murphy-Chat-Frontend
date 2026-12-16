import { splitProps } from "solid-js";

import type { UserLook } from "@murphy/lib";

import { typography } from "../../design/Text";
import { ColouredText } from "../../utils/ColouredText";

import { StyledName } from "./StyledName";

type Props = {
  /**
   * Username
   */
  username?: string;

  /**
   * Text colour
   */
  colour?: string;

  /**
   * Look of the user, its effect replaces the colour
   */
  look?: UserLook;
};

/**
 * Username
 *
 * @deprecated this seems unideal
 */
export function Username(props: Props) {
  const [local, remote] = splitProps(props, ["username", "colour", "look"]);

  return (
    <span {...remote} class={typography({ class: "label", size: "large" })}>
      <StyledName look={local.look}>
        <ColouredText colour={local.look?.name ? undefined : local.colour}>
          {local.username}
        </ColouredText>
      </StyledName>
    </span>
  );
}
