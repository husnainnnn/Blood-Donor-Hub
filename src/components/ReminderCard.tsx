// One eligible-again reminder: status, countdown, calendar download.

"use client";

import Link from "next/link";
import { MIN_DONATION_GAP_DAYS, daysSinceDonation, formatDate } from "@/lib/donors";
import {
  downloadCalendarReminder,
  reminderHeadline,
  type DonorReminder,
  type ReminderStatus,
} from "@/lib/reminders";

const STATUS_LABEL: Record<ReminderStatus, string> = {
  ready: "Eligible now",
  "due-soon": "Due soon",
  waiting: "Waiting",
  "first-time": "First-time donor",
};

export function ReminderStatusPill({ status }: { status: ReminderStatus }) {
  const styles: Record<ReminderStatus, string> = {
    ready: "bg-blood-600 text-white",
    "due-soon": "bg-blood-100 text-blood-700",
    waiting: "bg-stone-100 text-stone-600",
    "first-time": "bg-stone-100 text-stone-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status === "ready" && (
        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse-dot" />
      )}
      {STATUS_LABEL[status]}
    </span>
  );
}

export default function ReminderCard({
  reminder,
  leadDays,
  dismissed = false,
  onDismiss,
  onRestore,
  index = 0,
}: {
  reminder: DonorReminder;
  leadDays: number;
  dismissed?: boolean;
  onDismiss?: (key: string) => void;
  onRestore?: (key: string) => void;
  index?: number;
}) {
  const { donor } = reminder;
  const daysSince = daysSinceDonation(donor.lastDonation);
  const progress =
    daysSince === null
      ? 100
      : Math.min(100, Math.round((daysSince / MIN_DONATION_GAP_DAYS) * 100));
  const canCalendar = reminder.status === "waiting" || reminder.status === "due-soon";

  return (
    <li
      className={`animate-fade-up rounded-3xl border bg-white p-5 shadow-sm ${
        reminder.status === "ready" && !dismissed
          ? "border-blood-300 ring-1 ring-blood-100"
          : "border-stone-200"
      } ${dismissed ? "opacity-70" : ""}`}
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href={`/donor?id=${encodeURIComponent(donor.id)}`}
            className="font-bold text-stone-900 hover:text-blood-700 hover:underline"
          >
            {donor.name}
          </Link>
          <p className="mt-0.5 text-sm text-stone-500">
            {donor.city} · {donor.campus}
            {donor.seed ? " · demo donor" : " · registered on this device"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ReminderStatusPill status={reminder.status} />
          <span className="rounded-lg bg-blood-600 px-2.5 py-1 text-sm font-bold text-white">
            {donor.bloodGroup}
          </span>
        </div>
      </div>

      <p className="mt-3 font-semibold text-stone-800">{reminderHeadline(reminder)}</p>

      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-stone-50 px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
            Last donation
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-stone-900">
            {donor.lastDonation ? formatDate(donor.lastDonation) : "Never"}
          </dd>
        </div>
        <div className="rounded-2xl bg-stone-50 px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
            Eligible again
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-stone-900">
            {reminder.nextEligible ? formatDate(reminder.nextEligible) : "Any time"}
          </dd>
        </div>
        <div className="rounded-2xl bg-stone-50 px-2 py-2.5">
          <dt className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
            Reminder
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-stone-900">
            {reminder.status === "ready"
              ? "Now"
              : reminder.reminderDate
                ? formatDate(reminder.reminderDate)
                : "—"}
          </dd>
        </div>
      </dl>

      {donor.lastDonation && (
        <div className="mt-4">
          <div
            className="h-2 overflow-hidden rounded-full bg-stone-100"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${donor.name}'s waiting-period progress`}
          >
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                reminder.status === "ready" ? "bg-blood-600" : "bg-blood-400"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-stone-500">
            {reminder.status === "ready"
              ? `${MIN_DONATION_GAP_DAYS}-day wait complete — ${progress}%`
              : `${daysSince} of ${MIN_DONATION_GAP_DAYS} days waited — ${progress}%`}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {reminder.status === "ready" && (
          <Link
            href="/requests"
            className="rounded-full bg-blood-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blood-700"
          >
            See open requests
          </Link>
        )}
        {canCalendar && (
          <button
            type="button"
            onClick={() => downloadCalendarReminder(donor, leadDays)}
            className="rounded-full bg-blood-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Add to calendar
          </button>
        )}
        <Link
          href={`/donor?id=${encodeURIComponent(donor.id)}`}
          className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          View profile
        </Link>
        {dismissed
          ? onRestore && (
              <button
                type="button"
                onClick={() => onRestore(reminder.key)}
                className="rounded-full px-3 py-2 text-sm font-semibold text-blood-700 hover:bg-blood-50"
              >
                Restore reminder
              </button>
            )
          : onDismiss &&
            reminder.status !== "waiting" && (
              <button
                type="button"
                onClick={() => onDismiss(reminder.key)}
                className="rounded-full px-3 py-2 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-700"
              >
                Dismiss
              </button>
            )}
      </div>
      {canCalendar && (
        <p className="mt-2 text-xs text-stone-400">
          Downloads a calendar file for{" "}
          {reminder.nextEligible ? formatDate(reminder.nextEligible) : "the eligible date"}
          {leadDays > 0
            ? `, with an alarm ${leadDays} ${leadDays === 1 ? "day" : "days"} before`
            : ", with an alarm that morning"}
          .
        </p>
      )}
    </li>
  );
}
