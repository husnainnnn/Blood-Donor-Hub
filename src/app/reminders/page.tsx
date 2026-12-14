// Eligible-again reminders: when the 3-month wait ends, the hub says so.
//
// Reminders cover donors registered on this device. The demo donors are
// shown underneath as a preview of how each state looks. There is no
// server, so nothing is emailed or texted — reminders live in the app,
// in a downloadable calendar file, and (opt-in) in browser notifications.

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDonors, useReminders } from "@/lib/store";
import { MIN_DONATION_GAP_DAYS } from "@/lib/donors";
import {
  REMINDER_LEAD_OPTIONS,
  actionableReminders,
  buildReminders,
  notificationState,
  requestNotificationPermission,
  type NotificationState,
  type ReminderLeadDays,
} from "@/lib/reminders";
import ReminderCard from "@/components/ReminderCard";

export default function RemindersPage() {
  const { donors, ready: donorsReady } = useDonors();
  const {
    ready: settingsReady,
    leadDays,
    browserNotifications,
    dismissed,
    setLeadDays,
    setBrowserNotifications,
    dismissReminder,
    restoreReminder,
  } = useReminders();
  const [permission, setPermission] = useState<NotificationState>("unsupported");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setPermission(notificationState());
  }, []);

  const ready = donorsReady && settingsReady;
  const ownReminders = buildReminders(
    donors.filter((d) => !d.seed),
    leadDays,
  );
  const demoReminders = buildReminders(
    donors.filter((d) => d.seed),
    leadDays,
  );
  const ownVisible = ownReminders.filter((r) => !dismissed.includes(r.key));
  const ownDismissed = ownReminders.filter((r) => dismissed.includes(r.key));
  const dueCount = actionableReminders(ownVisible).length;
  const demoReady = demoReminders.filter((r) => r.status === "ready").length;
  const demoWaiting = demoReminders.filter((r) => r.status === "waiting");

  async function toggleNotifications() {
    setNotice("");
    if (browserNotifications) {
      setBrowserNotifications(false);
      setNotice("Browser notifications are off. In-app reminders still show here.");
      return;
    }
    const state = await requestNotificationPermission();
    setPermission(state);
    if (state === "granted") {
      setBrowserNotifications(true);
      setNotice(
        "Browser notifications are on. When you open the hub after becoming eligible again, you will get one notification per donation cycle.",
      );
    } else if (state === "denied") {
      setNotice(
        "Your browser blocked notifications for this site. You can allow them again in the browser's site settings — in-app and calendar reminders work either way.",
      );
    } else if (state === "unsupported") {
      setNotice(
        "This browser does not support notifications. In-app and calendar reminders work either way.",
      );
    }
  }

  return (
    <div className="animate-fade-up space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Eligible-again reminders
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-500 sm:text-base">
          Whole-blood donors wait {MIN_DONATION_GAP_DAYS} days (3 months)
          between donations. The hub counts that wait from your last donation
          date and reminds you when it is over — so a willing donor never
          quietly forgets.
        </p>
        {ready && dueCount > 0 && (
          <p className="mt-4 flex items-center gap-2 rounded-2xl border border-blood-200 bg-blood-50 px-4 py-3 text-sm font-semibold text-blood-700">
            <span className="h-2 w-2 shrink-0 rounded-full bg-blood-600 animate-pulse-dot" />
            {dueCount} of your {dueCount === 1 ? "donor is" : "donors are"}{" "}
            eligible again or nearly there — see below.
          </p>
        )}
      </header>

      {/* Settings */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">Reminder settings</h2>
        <p className="mt-1 text-sm text-stone-500">
          Saved in this browser only. The hub has no server, so reminders are
          never emailed or texted — they show in the app, in your calendar,
          and optionally as a browser notification.
        </p>

        <div className="mt-5">
          <p className="text-sm font-semibold text-stone-700">
            Remind me before I am eligible
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Reminder lead time">
            {REMINDER_LEAD_OPTIONS.map((days) => (
              <button
                key={days}
                type="button"
                aria-pressed={leadDays === days}
                onClick={() => setLeadDays(days as ReminderLeadDays)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  leadDays === days
                    ? "bg-blood-600 text-white"
                    : "border border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                {days === 0 ? "On the day" : `${days} days before`}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-stone-400">
            This sets when a reminder turns &ldquo;due soon&rdquo; here and how
            early the calendar alarm fires.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-5">
          <div className="max-w-md">
            <p className="text-sm font-semibold text-stone-700">
              Browser notifications
            </p>
            <p className="mt-0.5 text-sm text-stone-500">
              {permission === "unsupported"
                ? "Not supported in this browser."
                : browserNotifications && permission === "granted"
                  ? "On — one notification per donation cycle, when you open the hub."
                  : "Off — turn on to be notified when you open the hub after becoming eligible."}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleNotifications}
            disabled={permission === "unsupported"}
            aria-pressed={browserNotifications}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold ${
              browserNotifications
                ? "border border-blood-200 bg-blood-50 text-blood-700 hover:bg-blood-100"
                : "bg-blood-600 text-white hover:bg-blood-700"
            } disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-400`}
          >
            {browserNotifications ? "Turn off" : "Turn on"}
          </button>
        </div>
        {notice && (
          <p className="mt-4 animate-fade-in rounded-xl bg-blood-50 px-4 py-3 text-sm font-medium text-blood-700">
            {notice}
          </p>
        )}
      </section>

      {/* Your donors */}
      <section>
        <h2 className="text-lg font-bold text-stone-900">Your reminders</h2>
        <p className="mt-1 text-sm text-stone-500">
          Donors registered on this device, most urgent first.
        </p>
        {!ready ? (
          <p className="mt-4 text-sm text-stone-500">Loading reminders…</p>
        ) : ownReminders.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-stone-300 p-8 text-center">
            <p className="font-semibold text-stone-800">
              No donor registered on this device yet
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
              Register with your last donation date and the hub will count
              down your {MIN_DONATION_GAP_DAYS} days and remind you the moment
              you can give again.
            </p>
            <Link
              href="/register"
              className="mt-5 inline-block rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
            >
              Register as a donor
            </Link>
          </div>
        ) : ownVisible.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500 shadow-sm">
            All your reminders are dismissed. Recording a new donation starts
            a fresh reminder for the next cycle.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 lg:grid-cols-2">
            {ownVisible.map((reminder, i) => (
              <ReminderCard
                key={reminder.key}
                reminder={reminder}
                leadDays={leadDays}
                onDismiss={dismissReminder}
                index={i}
              />
            ))}
          </ul>
        )}

        {ready && ownDismissed.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-stone-500">
              Dismissed
            </h3>
            <ul className="mt-3 grid gap-3 lg:grid-cols-2">
              {ownDismissed.map((reminder, i) => (
                <ReminderCard
                  key={reminder.key}
                  reminder={reminder}
                  leadDays={leadDays}
                  dismissed
                  onRestore={restoreReminder}
                  index={i}
                />
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Demo preview */}
      <section>
        <h2 className="text-lg font-bold text-stone-900">How it looks — demo donors</h2>
        <p className="mt-1 max-w-2xl text-sm text-stone-500">
          The fictional demo donors, so every state is visible:{" "}
          {demoReady} eligible now
          {demoWaiting.length > 0 &&
            `, ${demoWaiting.length} still counting down the ${MIN_DONATION_GAP_DAYS} days`}
          . Their calendar files work too — try one.
        </p>
        {!ready ? (
          <p className="mt-4 text-sm text-stone-500">Loading reminders…</p>
        ) : (
          <ul className="mt-4 grid gap-3 lg:grid-cols-2">
            {demoReminders.map((reminder, i) => (
              <ReminderCard
                key={reminder.key}
                reminder={reminder}
                leadDays={leadDays}
                index={i}
              />
            ))}
          </ul>
        )}
      </section>

      {/* How reminders work */}
      <section className="rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">How reminders work</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Donate & log it",
              text: `Register with your last donation date, or log a donation from your profile. The ${MIN_DONATION_GAP_DAYS}-day count starts from that date.`,
            },
            {
              step: "2",
              title: "Get reminded",
              text: "This page, the home banner and the nav badge flag you as due soon, then eligible. Add the calendar file and your phone reminds you even with the hub closed.",
            },
            {
              step: "3",
              title: "Donate again",
              text: "Check open requests or the next camp, give blood, log it — and the next reminder is set automatically.",
            },
          ].map((item) => (
            <li key={item.step} className="rounded-2xl bg-white p-4 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blood-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <p className="mt-3 font-semibold text-stone-900">{item.title}</p>
              <p className="mt-1 text-sm text-stone-500">{item.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/camps"
            className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Find a donation camp
          </Link>
          <Link
            href="/requests"
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            View blood requests
          </Link>
        </div>
      </section>
    </div>
  );
}
