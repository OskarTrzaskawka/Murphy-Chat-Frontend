import { createSignal, JSX, Show } from "solid-js";

import { useLingui } from "@lingui/solid/macro";
import { type UserLook, ServerMember, User } from "@murphy/lib";
import { styled } from "styled-system/jsx";

import { lookColours } from "@murphy/common/lib/look";
import { Tooltip } from "@murphy/ui";

import contours from "../../../../../public/assets/brand/contours.svg";

import { Avatar, UserStatus } from "../../design";

import { ProfileBadges } from "./ProfileBadges";
import { ProfileStatus } from "./ProfileStatus";
import { StyledName } from "./StyledName";
import { WornTag } from "./TagChip";

/**
 * Top of every profile: banner, picture, names, badges and status
 */
export function ProfileBanner(props: {
  user: User;
  member?: ServerMember;
  bannerUrl?: string;
  onClick?: (e: MouseEvent) => void;
  onClickAvatar?: (e: MouseEvent) => void;
  /** Buttons next to the picture */
  children?: JSX.Element;
  /** Unsaved values while editing */
  preview?: {
    avatar?: string;
    displayName?: string;
    pronouns?: string;
    look?: UserLook;
  };
}) {
  const { t } = useLingui();
  const [isCopied, setIsCopied] = createSignal(false);

  const handle = () => `${props.user.username}#${props.user.discriminator}`;
  const name = () =>
    props.preview
      ? props.preview.displayName?.trim() || props.user.username
      : (props.member?.displayName ?? props.user.displayName);
  const pronouns = () =>
    props.preview
      ? props.preview.pronouns
      : (props.member?.pronouns ?? props.user.pronouns);

  const look = () => (props.preview ? props.preview.look : props.user.look);
  const background = () => {
    const [first, second] = lookColours(look());
    return look()?.colours?.length
      ? `linear-gradient(115deg, ${first}, ${second})`
      : "linear-gradient(115deg, #d9443a, #7a1d15 45%, #1c1014)";
  };

  function copyHandle(e: MouseEvent) {
    e.stopPropagation();
    void navigator.clipboard.writeText(handle());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <div>
      <Banner
        style={{
          "background-image": props.bannerUrl
            ? `url("${props.bannerUrl}")`
            : `url("${contours}"), ${background()}`,
        }}
        isLink={!!props.onClick}
        onClick={props.onClick}
      />
      <Top>
        <Picture>
          <Avatar
            src={
              props.preview
                ? (props.preview.avatar ?? props.user.defaultAvatarURL)
                : (props.member?.animatedAvatarURL ??
                  props.user.animatedAvatarURL)
            }
            size={84}
            look={look()}
            live
            holepunch="bottom-right"
            onClick={props.onClickAvatar}
            interactive={!!props.user.avatar && !!props.onClickAvatar}
            overlay={<UserStatus.Graphic status={props.user.presence} />}
          />
        </Picture>
        {props.children}
      </Top>
      <Names>
        <strong>
          <StyledName look={look()} live>
            {name()}
          </StyledName>
          <Show when={props.user.tag}>
            {(tag) => (
              <span>
                <WornTag tag={tag()} />
              </span>
            )}
          </Show>
        </strong>
        <span>
          <Tooltip
            content={isCopied() ? t`Copied!` : t`Click to copy username`}
            placement="top"
          >
            <button type="button" onClick={copyHandle}>
              {handle()}
            </button>
          </Tooltip>
          <Show when={pronouns()}> · {pronouns()}</Show>
        </span>
      </Names>
      <ProfileBadges user={props.user} />
      <ProfileStatus user={props.user} />
    </div>
  );
}

const Banner = styled("div", {
  base: {
    height: "116px",
    borderRadius: "var(--borderRadius-lg)",
    backgroundColor: "#0b0709",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  variants: {
    isLink: { true: { cursor: "pointer" } },
  },
});

const Top = styled("div", {
  base: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "8px",
    marginTop: "-46px",
    paddingInline: "10px",
    pointerEvents: "none",

    "& > *": { pointerEvents: "auto" },
  },
});

const Picture = styled("div", {
  base: {
    flexShrink: 0,
    padding: "5px",
    borderRadius: "30px",
    background: "var(--md-sys-color-surface-container-low)",
  },
});

const Names = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    padding: "6px 12px 0",

    "& strong": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: "8px",
      fontSize: "1.45rem",
      fontWeight: 800,
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
      overflowWrap: "anywhere",
    },
    "& > span": {
      fontSize: "0.92rem",
      overflowWrap: "anywhere",
      color: "var(--md-sys-color-on-surface-variant)",
    },
    "& button": {
      padding: 0,
      border: "none",
      font: "inherit",
      color: "inherit",
      cursor: "pointer",
      background: "transparent",
      _hover: { textDecoration: "underline" },
    },
  },
});
