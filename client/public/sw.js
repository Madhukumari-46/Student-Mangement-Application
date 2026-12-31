self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/lectures";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientsList) => {
        for (const client of clientsList) {
          if ("focus" in client) {
            client.navigate(targetUrl).catch(() => {});
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      })
  );
});

self.addEventListener("push", (event) => {
  const payload = event.data ? event.data.json() : {};
  const title = payload.title || "InstiFlow Lecture Reminder";
  const options = {
    body: payload.body || "You have an upcoming lecture.",
    icon: "/instiflow-logo.jpg",
    badge: "/instiflow-logo.jpg",
    tag: payload.tag || "lecture-push",
    vibrate: [200, 100, 200],
    requireInteraction: true,
    data: { url: payload.url || "/lectures" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
