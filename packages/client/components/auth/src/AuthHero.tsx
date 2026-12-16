import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { BRAND } from "@murphy/common/lib/brand";

import contours from "../../../public/assets/brand/contours.svg";
import mark from "../../../public/assets/brand/mark.svg";

/**
 * Brand artwork next to the login form. The parent hides it on small screens.
 */
export function AuthHero() {
  return (
    <>
      <Lines style={{ "background-image": `url("${contours}")` }} />
      <Mark src={mark} alt="" />
      <Name>{BRAND.name}</Name>
      <Tagline>
        <Trans>Chat, voice and music in one place.</Trans>
      </Tagline>
    </>
  );
}

const Lines = styled("div", {
  base: {
    position: "absolute",
    inset: 0,
    zIndex: -1,
    backgroundSize: "cover",
    backgroundPosition: "20% 50%",
  },
});

const Mark = styled("img", {
  base: {
    width: "min(62%, 300px)",
    margin: "auto",
    userSelect: "none",
    pointerEvents: "none",
  },
});

const Name = styled("p", {
  base: {
    margin: 0,
    fontSize: "clamp(2rem, 3.2vw, 2.9rem)",
    fontWeight: 800,
    letterSpacing: "-0.035em",
    lineHeight: 1.05,
  },
});

const Tagline = styled("p", {
  base: {
    margin: "8px 0 0",
    color: "#ffd0c2",
    fontSize: "1.15rem",
    fontWeight: 500,
    lineHeight: 1.4,
  },
});
