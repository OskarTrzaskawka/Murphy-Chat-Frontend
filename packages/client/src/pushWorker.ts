/// <reference lib="webworker" />
import { BRAND } from "../components/common/lib/brand";

declare let self: ServiceWorkerGlobalScope;

interface ChannelPartial {
  channel_type: string;
  name?: string;
}

interface PushPayload {
  title?: string;
  author?: string;
  body: string;
  icon?: string;
  channel?: ChannelPartial;
  url?: string;
}

const scope = new URL(self.registration.scope),
  root = scope.origin,
  userId = scope.pathname.slice(scope.pathname.lastIndexOf("@") + 1, -1);

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (typeof event.notification.data === "string") {
    event.waitUntil(self.clients.openWindow(event.notification.data));
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  const notif: PushPayload = JSON.parse(event.data.text());

  notif.title ||= notif.channel
    ? notif.channel.channel_type === "DirectMessage"
      ? notif.author || BRAND.name
      : `${notif.author} in ${notif.channel.name}`
    : BRAND.name;

  //Redirect instance URL
  const url = notif.url && new URL(notif.url);
  notif.url = `${root}${url ? `/i/${url.host}${url.pathname}/` : "/app"}#uid=${userId}`;

  event.waitUntil(
    self.registration.showNotification(notif.title, {
      icon: notif.icon,
      body: notif.body,
      data: notif.url,
    }),
  );
});
