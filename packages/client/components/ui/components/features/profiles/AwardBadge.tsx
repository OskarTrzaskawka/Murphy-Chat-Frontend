import { useLingui } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { type AwardId, AWARDS, awardSvg } from "@murphy/common/lib/awards";

/**
 * Names and requirements of the badges that people earn
 */
export function useAwardText() {
  const { t, i18n } = useLingui();

  const number = (value: number) =>
    new Intl.NumberFormat(i18n().locale).format(value);
  const unit = (value: number, of: "hour" | "month" | "year") =>
    new Intl.NumberFormat(i18n().locale, {
      style: "unit",
      unit: of,
      unitDisplay: "long",
    }).format(value);
  const time = (days: number) =>
    days < 365
      ? unit(Math.round(days / 30.4), "month")
      : unit(Math.round(days / 365), "year");

  const name = (id: AwardId) =>
    ({
      pioneer: t`Pioneer`,
      premium: "Premium",
      age: t`Account age`,
      messages: t`Talker`,
      voice: t`Voice`,
      stream: t`Streamer`,
      invited: t`Ambassador`,
      community: t`Community`,
    })[id];

  const about = (id: AwardId) =>
    ({
      pioneer: t`For the first people in Murphy Chat`,
      premium: t`How long you have had Premium without a break`,
      age: t`How long you have had your account`,
      messages: t`Messages you have sent`,
      voice: t`Time in voice channels`,
      stream: t`Time sharing your screen`,
      invited: t`New people who came with your invite`,
      community: t`Members of your biggest server`,
    })[id];

  /** What a level takes */
  const step = (id: AwardId, level: number) => {
    const steps = AWARDS[id];
    const value = steps[Math.min(level, steps.length) - 1];
    switch (id) {
      case "pioneer":
        return t`First ${number(value)} people`;
      case "premium":
        return value ? time(value) : t`Right away`;
      case "age":
        return time(value);
      case "messages":
        return t`${number(value)} messages`;
      case "voice":
      case "stream":
        return unit(value, "hour");
      default:
        return value === 1 ? t`1 person` : t`${number(value)} people`;
    }
  };

  return { name, about, step };
}

/**
 * Picture of a badge that people earn
 */
export function AwardBadge(props: {
  id: AwardId;
  level: number;
  size?: number;
}) {
  return (
    <Picture
      style={{ "--award-size": `${props.size ?? 30}px` }}
      // eslint-disable-next-line solid/no-innerhtml
      innerHTML={awardSvg(props.id, props.level)}
    />
  );
}

const Picture = styled("span", {
  base: {
    display: "block",
    flexShrink: 0,

    "& svg": {
      display: "block",
      width: "var(--award-size)",
      height: "var(--award-size)",
    },
  },
});
