import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../config/api";
import {
  getNotificationPermission,
  registerServiceWorker,
  requestNotificationPermission,
  showPushNotification,
} from "../utils/notifications";

const SEEN_KEY = "sma_seen_lectures";
const REMINDED_KEY = "sma_reminded_lectures";

const readSet = (key) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {
    return new Set();
  }
};

const writeSet = (key, set) => {
  localStorage.setItem(key, JSON.stringify([...set].slice(-200)));
};

const getLectureStart = (lecture) =>
  new Date(`${lecture.date}T${lecture.startTime}:00`);

export const useLectureNotifications = (isAuthenticated) => {
  const [permission, setPermission] = useState(getNotificationPermission);
  const initializedRef = useRef(false);

  const notifyUser = useCallback(async ({ title, body, tag }) => {
    const shown = await showPushNotification({ title, body, tag });
    if (!shown) {
      toast(`${title}: ${body}`, { icon: "🔔", duration: 6000 });
    }
  }, []);

  const enableNotifications = useCallback(async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === "granted") {
      toast.success("Notifications enabled!");
    } else if (result === "denied") {
      toast.error("Please allow notifications in your browser settings.");
    } else {
      toast.error("This browser does not support OS notifications.");
    }
    return result;
  }, []);

  const sendTestNotification = useCallback(async () => {
    const perm =
      permission === "granted" ? "granted" : await enableNotifications();
    if (perm === "granted") {
      await showPushNotification({
        title: "Lecture Notification Active",
        body: "You will get alerts like this when teachers schedule lectures.",
        tag: `test-${Date.now()}`,
      });
    }
  }, [permission, enableNotifications]);

  useEffect(() => {
    if (!isAuthenticated) {
      initializedRef.current = false;
      return undefined;
    }

    registerServiceWorker();

    const checkLectures = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/v1/lecture/all`, {
          withCredentials: true,
        });
        const lectures = data.lectures || [];
        const seen = readSet(SEEN_KEY);
        const reminded = readSet(REMINDED_KEY);
        const now = Date.now();

        if (!initializedRef.current) {
          lectures.forEach((lec) => seen.add(lec._id));
          writeSet(SEEN_KEY, seen);
          initializedRef.current = true;
        } else {
          for (const lec of lectures) {
            if (!seen.has(lec._id)) {
              seen.add(lec._id);
              await notifyUser({
                title: `New Lecture: ${lec.subject}`,
                body: `${lec.teacherName} • ${lec.date} at ${lec.startTime} (${lec.room})`,
                tag: `new-${lec._id}`,
              });
            }
          }
          writeSet(SEEN_KEY, seen);
        }

        for (const lec of lectures) {
          if (reminded.has(lec._id)) continue;
          const diffMin = (getLectureStart(lec).getTime() - now) / 60000;
          const windowMin = Number(lec.notifyBeforeMinutes) || 10;
          if (diffMin > -5 && diffMin <= windowMin) {
            reminded.add(lec._id);
            const minsText =
              diffMin <= 0
                ? "starting now"
                : `starts in ${Math.ceil(diffMin)} min`;
            await notifyUser({
              title: `${lec.subject} ${minsText}`,
              body: `${lec.startTime}–${lec.endTime} • Room ${lec.room} (${lec.teacherName})`,
              tag: `remind-${lec._id}`,
            });
          }
        }
        writeSet(REMINDED_KEY, reminded);
      } catch {
        // Silent retry on next interval.
      }
    };

    checkLectures();
    const timer = setInterval(checkLectures, 30000);
    return () => clearInterval(timer);
  }, [isAuthenticated, notifyUser]);

  return { permission, enableNotifications, sendTestNotification };
};
