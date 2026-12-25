// Notifications only: nothing is cached, so the dashboard is always current.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => { let d = {}; try { d = e.data.json(); } catch { /* empty push */ } e.waitUntil(self.registration.showNotification(d.title || "Reel Autopilot", { body: d.body || "", icon: "/icon-192.png", data: { url: d.url || "/" } })); });
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow(e.notification.data.url)); });
