import { Trans } from "@lingui/solid/macro";

import { useState } from "@murphy/state";
import { CategoryButton, Symbol, Toggle } from "@murphy/ui";

import { Section } from "../_layout/Section";

const READABLE_FONT = "OpenDyslexic";
const DEFAULT_FONT = "Figtree Variable";

/**
 * Options that make the app easier to read and use
 */
export default function Accessibility() {
  const state = useState();

  return (
    <div>
      <Section title={<Trans>Movement</Trans>}>
        <CategoryButton
          icon={<Symbol>gif_box</Symbol>}
          action={
            <Toggle
              checked={state.settings.getValue(
                "accessibility:autoplay_gif_on_hover",
              )}
            />
          }
          description={
            <Trans>They play when you point at them or open them.</Trans>
          }
          onClick={() =>
            state.settings.setValue(
              "accessibility:autoplay_gif_on_hover",
              !state.settings.getValue("accessibility:autoplay_gif_on_hover"),
            )
          }
        >
          <Trans>Don't play GIFs automatically</Trans>
        </CategoryButton>
        <CategoryButton
          icon={<Symbol>blur_off</Symbol>}
          action={<Toggle checked={!state.theme.blur} />}
          description={
            <Trans>Solid backgrounds, also faster on older computers.</Trans>
          }
          onClick={() => state.theme.toggleBlur()}
        >
          <Trans>Turn off transparency</Trans>
        </CategoryButton>
      </Section>

      <Section title={<Trans>Reading</Trans>}>
        <CategoryButton
          icon={<Symbol>font_download</Symbol>}
          action={
            <Toggle checked={state.theme.interfaceFont === READABLE_FONT} />
          }
          description={<Trans>Uses the OpenDyslexic font everywhere.</Trans>}
          onClick={() =>
            state.theme.setInterfaceFont(
              state.theme.interfaceFont === READABLE_FONT
                ? DEFAULT_FONT
                : READABLE_FONT,
            )
          }
        >
          <Trans>Font for people with dyslexia</Trans>
        </CategoryButton>
        <CategoryButton
          icon={<Symbol>format_size</Symbol>}
          action={<Toggle checked={state.theme.messageSize >= 18} />}
          description={<Trans>You can fine-tune the size in Appearance.</Trans>}
          onClick={() =>
            (state.theme.messageSize = state.theme.messageSize >= 18 ? 15 : 18)
          }
        >
          <Trans>Larger messages</Trans>
        </CategoryButton>
      </Section>
    </div>
  );
}
