import type { Server } from "@murphy/lib";
import { Avatar } from "@murphy/ui/components/design";
import { Symbol } from "@murphy/ui/components/utils";
import { Show } from "solid-js";
import { styled } from "styled-system/jsx";

export type SidebarSection = {
  type: "section";
  id: string;
  symbol: string;
  fill: boolean;
};

export const ServerItem = (props: {
  style: unknown;
  tabIndex: number;
  item: Server | SidebarSection;
  onClick: (e: MouseEvent) => void;
}) => {
  const asSection = () => props.item as SidebarSection;
  const asServer = () => props.item as Server;
  const isSection = () => asSection().type === "section";

  return (
    <ServerOption
      style={props.style as never}
      tabIndex={props.tabIndex}
      role="listitem"
      onClick={(e) => {
        e.stopPropagation();
        props.onClick(e);
      }}
    >
      <Show
        when={isSection()}
        fallback={
          <Avatar
            size={32}
            src={asServer().animatedIconURL}
            fallback={asServer().name}
          />
        }
      >
        <Symbol fill={asSection().fill} size={32}>
          {asSection().symbol}
        </Symbol>
      </Show>
    </ServerOption>
  );
};

const ServerOption = styled("div", {
  base: {
    width: "100%",
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
  },
});
