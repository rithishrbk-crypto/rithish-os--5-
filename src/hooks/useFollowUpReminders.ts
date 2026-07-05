import { useEffect, useState } from "react";

export function useFollowUpReminders(dueCount: number, overdueCount: number) {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  );

  const requestPermission = async () => {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setPermission(result);
  };

  useEffect(() => {
    if (permission !== "granted") return;
    if (dueCount + overdueCount === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const key = `rithish-os:notified-${today}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    const total = dueCount + overdueCount;
    new Notification("Rithish OS", {
      body: `${total} lead follow-up${total === 1 ? "" : "s"} need attention today.`,
    });
  }, [permission, dueCount, overdueCount]);

  return { permission, requestPermission };
}
