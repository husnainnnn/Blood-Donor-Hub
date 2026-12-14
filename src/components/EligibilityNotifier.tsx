// Opt-in browser notifications for eligible-again reminders.
//
// Renders nothing. When the donor has turned notifications on in
// /reminders and granted permission, opening the hub shows one
// notification per donation cycle for donors registered on this device
// who are eligible again (or inside their reminder window). Demo seed
// donors never notify, and a dismissed reminder stays quiet.

"use client";

import { useEffect, useRef } from "react";
import { useDonors, useReminders } from "@/lib/store";
import {
  actionableReminders,
  buildReminders,
  notificationState,
  showReminderNotification,
} from "@/lib/reminders";

export default function EligibilityNotifier() {
  const { donors, ready: donorsReady } = useDonors();
  const {
    ready: settingsReady,
    leadDays,
    browserNotifications,
    dismissed,
    notified,
    markNotified,
  } = useReminders();
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    if (!donorsReady || !settingsReady) return;
    checked.current = true;
    if (!browserNotifications || notificationState() !== "granted") return;

    const ownDonors = donors.filter((d) => !d.seed);
    const due = actionableReminders(buildReminders(ownDonors, leadDays)).filter(
      (r) => !dismissed.includes(r.key) && !notified.includes(r.key),
    );
    // At most three at once, so opening the hub never spams.
    for (const reminder of due.slice(0, 3)) {
      if (showReminderNotification(reminder)) markNotified(reminder.key);
    }
  }, [
    donors,
    donorsReady,
    settingsReady,
    leadDays,
    browserNotifications,
    dismissed,
    notified,
    markNotified,
  ]);

  return null;
}
