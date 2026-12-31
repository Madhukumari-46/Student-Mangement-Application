let swRegistration = null;

export const isNotificationSupported = () =>
  typeof window !== "undefined" && "Notification" in window;

export const getNotificationPermission = () =>
  isNotificationSupported() ? Notification.permission : "unsupported";

export const registerServiceWorker = async () => {
  if (!("serviceWorker" in navigator)) return null;
  try {
    swRegistration = await navigator.serviceWorker.register("/sw.js");
    return swRegistration;
  } catch {
    return null;
  }
};

export const requestNotificationPermission = async () => {
  if (!isNotificationSupported()) return "unsupported";
  const result = await Notification.requestPermission();
  if (result === "granted") {
    await registerServiceWorker();
  }
  return result;
};

export const playNotificationChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore audio errors when autoplay is blocked.
  }
};

export const showPushNotification = async ({
  title,
  body,
  tag = "lecture-alert",
  url = "/lectures",
}) => {
  if (!isNotificationSupported() || Notification.permission !== "granted") {
    return false;
  }
  const options = {
    body,
    icon: "/instiflow-logo.jpg",
    badge: "/instiflow-logo.jpg",
    tag,
    renotify: true,
    vibrate: [200, 100, 200],
    requireInteraction: true,
    data: { url },
  };
  try {
    const reg =
      swRegistration ||
      (navigator.serviceWorker && (await navigator.serviceWorker.ready));
    if (reg && reg.showNotification) {
      await reg.showNotification(title, options);
    } else {
      new Notification(title, options);
    }
    playNotificationChime();
    return true;
  } catch {
    return false;
  }
};
