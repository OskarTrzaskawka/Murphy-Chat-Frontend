import { typography } from "@murphy/ui/components/design";
import { styled } from "styled-system/jsx";

export const ExplainerBody = styled("span", {
  base: {
    ...typography.raw({ class: "body", size: "small" }),
    color: "var(--md-sys-color-on-surface-variant)",
  },
});
