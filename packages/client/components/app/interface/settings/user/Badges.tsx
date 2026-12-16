import { For } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useUser } from "@murphy/client";
import { type AwardId, AWARDS } from "@murphy/common/lib/awards";
import { AwardBadge, useAwardText } from "@murphy/ui";

import { Section } from "../_layout/Section";

/**
 * All badges that people can earn and how far you are
 */
export function Badges() {
  const user = useUser();
  const text = useAwardText();
  const level = (id: AwardId) =>
    user()?.awards.find((award) => award.id === id)?.level ?? 0;

  return (
    <div>
      <For each={Object.keys(AWARDS) as AwardId[]}>
        {(id) => (
          <Section title={text.name(id)} description={text.about(id)} plain>
            <Levels>
              <For each={AWARDS[id] as readonly number[]}>
                {(_, index) => (
                  <Level data-earned={index() < level(id) || undefined}>
                    <AwardBadge id={id} level={index() + 1} size={58} />
                    <strong>
                      <Trans>Level {index() + 1}</Trans>
                    </strong>
                    <span>{text.step(id, index() + 1)}</span>
                  </Level>
                )}
              </For>
            </Levels>
          </Section>
        )}
      </For>
    </div>
  );
}

const Levels = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(108px, 1fr))",
    gap: "16px 8px",
  },
});

const Level = styled("div", {
  base: {
    display: "grid",
    justifyItems: "center",
    alignContent: "start",
    gap: "2px",
    textAlign: "center",
    fontSize: "0.85rem",
    color: "var(--md-sys-color-on-surface-variant)",

    "& strong": { color: "var(--md-sys-color-on-surface)" },
    "&:not([data-earned]) > :first-child": {
      opacity: 0.35,
      filter: "grayscale(1)",
    },
  },
});
