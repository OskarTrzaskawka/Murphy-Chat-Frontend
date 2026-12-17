import { IFormGroup } from "solid-forms";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";

import { Trans } from "@lingui/solid/macro";
import { styled } from "styled-system/jsx";

import { useClient } from "@murphy/client";
import { createOwnProfileResource } from "@murphy/client/resources";
import type { UserLook } from "@murphy/lib";
import { useModals } from "@murphy/modal";
import { Avatar, CategoryButton, Profile, ProfileArt } from "@murphy/ui";

import { Section } from "../../_layout/Section";

import { LookEditor } from "./LookEditor";
import { UserProfileEditor } from "./UserProfileEditor";
import { WearTag } from "./WearTag";

/**
 * Edit profile, next to a card that follows what you type
 */
export function EditProfile() {
  const client = useClient();
  const { openModal } = useModals();
  const profile = createOwnProfileResource();
  const [form, setForm] = createSignal<IFormGroup>();
  const [look, setLook] = createSignal<UserLook>(client().user?.look ?? {});

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const value = (name: string) => (form()?.controls as any)?.[name]?.value;
  const image = (name: string) => createImageUrl(() => value(name));
  const avatar = image("avatar");
  const banner = image("banner");

  return (
    <div>
      <Columns>
        <UserProfileEditor user={client().user!} profile={profile.data}>
          {(group) => {
            queueMicrotask(() => setForm(group));
            return null;
          }}
        </UserProfileEditor>
        <Preview>
          <strong>
            <Trans>This is what others see</Trans>
          </strong>
          <PreviewCard>
            <Profile.Banner
              user={client().user!}
              bannerUrl={banner()}
              preview={{
                avatar: avatar(),
                displayName: value("displayName"),
                pronouns: value("pronouns"),
                look: look(),
              }}
            />
            <Profile.Bio content={value("bio")} full />
            <ProfileArt look={look()} />
          </PreviewCard>
        </Preview>
      </Columns>

      <LookEditor look={look()} onChange={setLook} />

      <WearTag />

      <Show when={client().servers.size()}>
        <Section
          title={<Trans>A different profile for each server</Trans>}
          description={
            <Trans>
              Use another name or picture in a server. Elsewhere nothing
              changes.
            </Trans>
          }
        >
          <For each={client().servers.toList()}>
            {(server) => (
              <CategoryButton
                icon={
                  <Avatar
                    src={server.animatedIconURL}
                    size={38}
                    fallback={server.name}
                  />
                }
                iconBackground={false}
                action="chevron"
                description={
                  <Show
                    when={server.member?.nickname}
                    fallback={<Trans>Uses your main profile</Trans>}
                  >
                    <Trans>Shown as {server.member!.nickname}</Trans>
                  </Show>
                }
                onClick={() =>
                  openModal({
                    type: "server_identity",
                    member: server.member!,
                  })
                }
              >
                {server.name}
              </CategoryButton>
            )}
          </For>
        </Section>
      </Show>
    </div>
  );
}

/**
 * URL for an image field, which holds either a URL or a newly picked file
 */
function createImageUrl(source: () => unknown) {
  const [url, setUrl] = createSignal<string>();

  createEffect(() => {
    const current = source();
    if (Array.isArray(current) && current[0] instanceof File) {
      const object = URL.createObjectURL(current[0]);
      setUrl(object);
      onCleanup(() => URL.revokeObjectURL(object));
    } else setUrl((current as string) || undefined);
  });

  return url;
}

const Columns = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 300px",
    alignItems: "start",
    gap: "28px",
    marginBlockEnd: "28px",

    "@media (max-width: 1080px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
});

const Preview = styled("div", {
  base: {
    position: "sticky",
    top: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",

    "@media (max-width: 1080px)": { position: "static", order: -1 },
  },
});

const PreviewCard = styled("div", {
  base: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    padding: "10px",
    borderRadius: "var(--borderRadius-xl)",
    border: "1px solid var(--md-sys-color-outline-variant)",
    background: "var(--md-sys-color-surface-container-low)",
  },
});
