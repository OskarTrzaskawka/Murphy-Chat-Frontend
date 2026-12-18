import { Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { useQuery } from "@tanstack/solid-query";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { useTime } from "@murphy/i18n";
import type { Server } from "@murphy/lib";
import { fetchEvents } from "@murphy/lib/planned";
import { useModals } from "@murphy/modal";
import { Ripple, Symbol } from "@murphy/ui";

/**
 * Opens what is planned in the server
 */
export function EventsEntry(props: { server: Server }) {
  const client = useClient();
  const dayjs = useTime();
  const { openModal } = useModals();

  const query = useQuery(() => ({
    queryKey: ["events", props.server.id],
    queryFn: () => fetchEvents(client(), props.server),
    staleTime: 5 * 60_000,
    retry: false,
  }));
  const events = () => (query.isSuccess ? query.data : []);

  return (
    <Show when={events().length || props.server.havePermission("ManageServer")}>
      <Entry
        type="button"
        onClick={() =>
          openModal({ type: "server_events", server: props.server })
        }
      >
        <Ripple />
        <Symbol size={20}>event</Symbol>
        <div>
          <Show when={events()[0]} fallback={<Trans>Events</Trans>}>
            {(next) => (
              <>
                {next().name}
                <small>{dayjs(next().starts_at).calendar()}</small>
              </>
            )}
          </Show>
        </div>
        <Show when={events().length > 1}>
          <small>+{events().length - 1}</small>
        </Show>
      </Entry>
    </Show>
  );
}

const Entry = styled("button", {
  base: {
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "calc(100% - 16px)",
    minHeight: "42px",
    margin: "8px 8px 0",
    paddingInline: "12px",
    cursor: "pointer",
    fontWeight: 500,
    textAlign: "start",
    borderRadius: "var(--borderRadius-full)",
    color: "var(--md-sys-color-on-surface-variant)",
    background: "transparent",
    "& > div": {
      flexGrow: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      whiteSpace: "nowrap",
      overflow: "hidden",
    },
    "& small": { fontWeight: 400, fontSize: "0.75rem" },
  },
});
