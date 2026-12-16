import { useClient } from "@murphy/client";
import { BRAND } from "@murphy/common/lib/brand";
import { PublicChannelInvite, ServerPublicInvite } from "@murphy/lib";
import { useNavigate } from "@murphy/routing";

import { useModals } from ".";

/**
 * Function that takes people to our own server, and asks them to join first if
 * they are not in it yet
 */
export function useSupportServer() {
  const client = useClient();
  const navigate = useNavigate();
  const { openModal, closeAll, showError } = useModals();

  return async () => {
    try {
      const invite = PublicChannelInvite.from(
        client(),
        await client().api.get(`/invites/${BRAND.supportInvite as ""}`),
      );

      closeAll();
      const server = (invite as ServerPublicInvite).server;
      if (server) navigate(server.path);
      else openModal({ type: "invite", invite });
    } catch (error) {
      showError(error);
    }
  };
}
