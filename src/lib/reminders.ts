// Eligible-again reminders.
//
// There is no server behind the hub (static site, demo data in the
// browser), so a reminder cannot be emailed or texted. Instead the hub
// reminds in three honest ways:
//   1. in the app — the /reminders page, the home banner and the nav badge;
//   2. a downloadable calendar file (.ics) for the next eligible date,
//      with an alarm `leadDays` before it, which the donor's own phone
//      calendar then delivers even when the hub is closed;
//   3. an optional browser notification, only if the donor turns it on
//      and grants permission, fired once per donation cycle when they
//      next open the hub after becoming eligible (or nearly).

import {
  MIN_DONATION_GAP_DAYS,
  daysSinceDonation,
  daysUntilEligible,
  formatDate,
  isEligible,
  nextEligibleDate,
  type Donor,
} from "./donors";

/** How many days before the eligible date a reminder may be set for. */
export const REMINDER_LEAD_OPTIONS = [0, 3, 7, 14] as const;
export type ReminderLeadDays = (typeof REMINDER_LEAD_OPTIONS)[number];
export const DEFAULT_LEAD_DAYS: ReminderLeadDays = 7;

/** A donor counts as "due soon" once their reminder date has arrived. */
export type ReminderStatus = "ready" | "due-soon" | "waiting" | "first-time";

export interface DonorReminder {
  donor: Donor;
  status: ReminderStatus;
  /** Date the 3-month wait ends, or null for a first-time donor. */
  nextEligible: Date | null;
  /** Date the reminder fires: nextEligible minus the chosen lead time. */
  reminderDate: Date | null;
  /** Days until eligible again (0 when ready). */
  daysUntil: number;
  /** Days since the wait ended (0 while still waiting). */
  daysReady: number;
  /** Stable id for this donation cycle, used for dismiss/notify-once. */
  key: string;
}

/**
 * One reminder per donation cycle. Recording a new donation changes
 * lastDonation, which changes the key — so an old dismissal never
 * silences the reminder for the next cycle.
 */
export function reminderKey(donor: Donor): string {
  return `${donor.id}:${donor.lastDonation ?? "never"}`;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function donorReminder(
  donor: Donor,
  leadDays: number = DEFAULT_LEAD_DAYS,
  on: Date = new Date(),
): DonorReminder {
  const today = startOfDay(on);
  const nextEligible = nextEligibleDate(donor.lastDonation);
  const key = reminderKey(donor);

  if (!donor.lastDonation || !nextEligible) {
    return {
      donor,
      status: "first-time",
      nextEligible: null,
      reminderDate: null,
      daysUntil: 0,
      daysReady: 0,
      key,
    };
  }

  const reminderDate = new Date(nextEligible);
  reminderDate.setDate(reminderDate.getDate() - leadDays);
  const daysUntil = daysUntilEligible(donor.lastDonation, on);
  const ready = isEligible(donor.lastDonation, on);
  const daysReady = ready
    ? Math.max(0, (daysSinceDonation(donor.lastDonation, on) ?? 0) - MIN_DONATION_GAP_DAYS)
    : 0;

  return {
    donor,
    status: ready ? "ready" : today >= startOfDay(reminderDate) ? "due-soon" : "waiting",
    nextEligible,
    reminderDate,
    daysUntil,
    daysReady,
    key,
  };
}

const STATUS_ORDER: Record<ReminderStatus, number> = {
  ready: 0,
  "due-soon": 1,
  waiting: 2,
  "first-time": 3,
};

/** All reminders, most actionable first (ready, then soonest eligible). */
export function buildReminders(
  donors: Donor[],
  leadDays: number = DEFAULT_LEAD_DAYS,
  on: Date = new Date(),
): DonorReminder[] {
  return donors
    .map((donor) => donorReminder(donor, leadDays, on))
    .sort((a, b) => {
      const byStatus = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (byStatus !== 0) return byStatus;
      // Among ready donors the longest-waiting comes first; among the
      // rest, whoever becomes eligible soonest.
      if (a.status === "ready") return b.daysReady - a.daysReady;
      return a.daysUntil - b.daysUntil;
    });
}

/** Reminders that want attention now: ready, or inside the lead window. */
export function actionableReminders(reminders: DonorReminder[]): DonorReminder[] {
  return reminders.filter((r) => r.status === "ready" || r.status === "due-soon");
}

export function reminderHeadline(reminder: DonorReminder): string {
  const first = reminder.donor.name.split(" ")[0];
  switch (reminder.status) {
    case "ready":
      return reminder.daysReady === 0
        ? `${first} is eligible to donate again today`
        : `${first} has been eligible again for ${reminder.daysReady} ${
            reminder.daysReady === 1 ? "day" : "days"
          }`;
    case "due-soon":
      return `${first} can donate again in ${reminder.daysUntil} ${
        reminder.daysUntil === 1 ? "day" : "days"
      }`;
    case "waiting":
      return `${first} can donate again on ${
        reminder.nextEligible ? formatDate(reminder.nextEligible) : "—"
      }`;
    case "first-time":
      return `${first} has not donated yet — no wait to count down`;
  }
}

// ---- Calendar file (.ics) ----

function icsEscape(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function icsDateTime(d: Date, hour: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hour)}0000`;
}

/**
 * A one-event calendar file for the donor's next eligible date, 9:00–9:30
 * local time, with an alarm `leadDays` before. Returns null when there is
 * no future eligible date to remind about (already eligible / first-time).
 */
export function buildCalendarIcs(
  donor: Donor,
  leadDays: number = DEFAULT_LEAD_DAYS,
  on: Date = new Date(),
): string | null {
  const next = nextEligibleDate(donor.lastDonation);
  if (!next || isEligible(donor.lastDonation, on)) return null;

  const first = donor.name.split(" ")[0];
  const summary = `Eligible to donate blood again (${donor.bloodGroup})`;
  const description =
    `${first}'s ${MIN_DONATION_GAP_DAYS}-day wait since donating on ` +
    `${donor.lastDonation ? formatDate(donor.lastDonation) : "—"} is over on ` +
    `${formatDate(next)}. One donation can save up to three lives — ` +
    `check Blood Donor Hub for open requests and upcoming camps.`;
  const trigger = leadDays > 0 ? `-P${leadDays}D` : "PT0S";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Blood Donor Hub//Eligible-again reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reminderKey(donor)}@blood-donor-hub`,
    `DTSTAMP:${on.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${icsDateTime(next, 9)}`,
    `DTEND:${icsDateTime(next, 9)}`.replace("T090000", "T093000"),
    `SUMMARY:${icsEscape(summary)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(summary)}`,
    `TRIGGER;RELATED=START:${trigger}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}

/** Download the calendar reminder in the browser. False if not applicable. */
export function downloadCalendarReminder(
  donor: Donor,
  leadDays: number = DEFAULT_LEAD_DAYS,
): boolean {
  const ics = buildCalendarIcs(donor, leadDays);
  if (!ics) return false;
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `blood-donor-hub-reminder-${donor.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return true;
}

// ---- Browser notifications (opt-in only) ----

export type NotificationState = "unsupported" | "default" | "granted" | "denied";

export function notificationState(): NotificationState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationState> {
  if (notificationState() === "unsupported") return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return notificationState();
  }
}

/** Show one notification for a reminder. False if permission is missing. */
export function showReminderNotification(reminder: DonorReminder): boolean {
  if (notificationState() !== "granted") return false;
  try {
    new Notification("Blood Donor Hub — eligible again", {
      body: `${reminderHeadline(reminder)}. One donation can save up to three lives.`,
      tag: reminder.key,
    });
    return true;
  } catch {
    return false;
  }
}
