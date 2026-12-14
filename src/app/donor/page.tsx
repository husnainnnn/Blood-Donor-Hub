// Donor profile + eligibility: the donor's details, 3-month rule status
// and next eligible date, auto-calculated from the last donation date.
// Deep-linkable: /donor?id=seed-1 (query param, so it works in the static
// export for seed donors and donors registered on this device).

"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useDonors, useReminders } from "@/lib/store";
import {
  donorReminder,
  downloadCalendarReminder,
  reminderHeadline,
} from "@/lib/reminders";
import { ReminderStatusPill } from "@/components/ReminderCard";
import {
  MIN_DONATION_GAP_DAYS,
  daysSinceDonation,
  daysUntilEligible,
  formatDate,
  isEligible,
  nextEligibleDate,
} from "@/lib/donors";
import { EligibilityBadge } from "@/components/DonorCard";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  DONOR_BADGES,
  currentBadge,
  donationCount,
  donationHistory,
  downloadCertificate,
  livesHelpedEstimate,
  nextBadge,
} from "@/lib/donations";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

function DonorProfileInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { donors, ready, recordDonation } = useDonors();
  const { leadDays, dismissed, dismissReminder, restoreReminder } = useReminders();
  const donor = donors.find((d) => d.id === id) ?? null;

  const today = new Date().toISOString().slice(0, 10);
  const [donationDate, setDonationDate] = useState(today);
  const [donationLocation, setDonationLocation] = useState("");
  const [recorded, setRecorded] = useState(false);
  const [error, setError] = useState("");

  if (!ready) {
    return <p className="text-sm text-stone-500">Loading profile…</p>;
  }

  if (!donor) {
    return (
      <div className="mx-auto max-w-xl animate-fade-up rounded-3xl border border-dashed border-stone-300 p-8 text-center">
        <p className="font-semibold text-stone-800">Donor not found</p>
        <p className="mt-1 text-sm text-stone-500">
          This profile may have been removed, or the link is from another
          browser (your own registrations live only on the device where you
          made them).
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/search"
            className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Find donors
          </Link>
          <Link
            href="/"
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            Back home
          </Link>
        </div>
      </div>
    );
  }

  const eligible = isEligible(donor.lastDonation);
  const nextDate = nextEligibleDate(donor.lastDonation);
  const daysLeft = daysUntilEligible(donor.lastDonation);
  const daysSince = daysSinceDonation(donor.lastDonation);
  const waitProgress =
    daysSince === null
      ? 100
      : Math.min(100, Math.round((daysSince / MIN_DONATION_GAP_DAYS) * 100));
  // Only donors registered on this device can log a donation here;
  // the demo seed donors are read-only.
  const ownDonor = !donor.seed;
  const history = donationHistory(donor);
  const totalDonations = donationCount(donor);
  const badge = currentBadge(donor);
  const upcomingBadge = nextBadge(donor);
  const reminder = donorReminder(donor, leadDays);
  const reminderDismissed = dismissed.includes(reminder.key);

  function handleRecord() {
    setError("");
    if (!donationDate) {
      setError("Please pick the date you donated.");
      return;
    }
    if (donationDate > today) {
      setError("The donation date cannot be in the future.");
      return;
    }
    if (history.some((record) => record.date === donationDate)) {
      setError("A donation on that date is already in your history.");
      return;
    }
    recordDonation(donor!.id, donationDate, donationLocation);
    setRecorded(true);
  }

  return (
    <div className="mx-auto max-w-2xl animate-fade-up space-y-6">
      <Link
        href="/search"
        className="text-sm font-semibold text-blood-700 hover:text-blood-800"
      >
        ← Back to donors
      </Link>

      {/* Profile header */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">{donor.name}</h1>
            <p className="mt-1 text-sm text-stone-500">
              {donor.city} · {donor.campus}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Contact: <span className="font-medium text-stone-700">{donor.phone}</span>
              {donor.seed && (
                <span className="ml-2 text-xs text-stone-400">(demo number)</span>
              )}
            </p>
            <div className="mt-3">
              {donor.whatsappConsent ? (
                <span className="flex flex-wrap items-center gap-2">
                  <WhatsAppButton donor={donor} label="Chat on WhatsApp" />
                  <span className="text-xs text-stone-400">
                    {donor.name.split(" ")[0]} agreed to WhatsApp contact from
                    patients.
                  </span>
                </span>
              ) : (
                <p className="text-xs text-stone-400">
                  WhatsApp contact is off for this donor — they have not opted
                  in, so please use the phone number above.
                </p>
              )}
            </div>
          </div>
          <span className="rounded-2xl bg-blood-600 px-4 py-2 text-xl font-bold text-white">
            {donor.bloodGroup}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <EligibilityBadge donor={donor} />
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blood-600 px-2.5 py-1 text-xs font-semibold text-white">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 2.5c3.5 4.6 7 8.6 7 12.3a7 7 0 1 1-14 0C5 11.1 8.5 7.1 12 2.5Z" />
              </svg>
              {badge.name} · {totalDonations}{" "}
              {totalDonations === 1 ? "donation" : "donations"}
            </span>
          )}
          <span className="text-xs text-stone-400">
            Registered {formatDate(donor.registeredAt)}
          </span>
        </div>
      </section>

      {/* Eligibility */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">Eligibility</h2>
        <p className="mt-1 text-sm text-stone-500">
          Whole-blood donors must wait at least {MIN_DONATION_GAP_DAYS} days
          (3 months) between donations.
        </p>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-stone-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Last donation
            </dt>
            <dd className="mt-1 font-semibold text-stone-900">
              {donor.lastDonation ? formatDate(donor.lastDonation) : "Never donated"}
            </dd>
          </div>
          <div className="rounded-2xl bg-stone-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Status
            </dt>
            <dd className="mt-1 font-semibold text-stone-900">
              {donor.lastDonation === null
                ? "First-time donor"
                : eligible
                  ? "Eligible now"
                  : `Eligible in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`}
            </dd>
          </div>
          <div className="rounded-2xl bg-stone-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Next eligible date
            </dt>
            <dd className="mt-1 font-semibold text-stone-900">
              {nextDate ? formatDate(nextDate) : "Any time"}
            </dd>
          </div>
        </dl>

        {/* 3-month wait progress */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>
              {donor.lastDonation === null
                ? "No waiting period — ready to donate"
                : eligible
                  ? `Waiting period complete (${daysSince} of ${MIN_DONATION_GAP_DAYS} days)`
                  : `${daysSince} of ${MIN_DONATION_GAP_DAYS} days waited`}
            </span>
            <span>{waitProgress}%</span>
          </div>
          <div
            className="mt-2 h-2.5 overflow-hidden rounded-full bg-stone-100"
            role="progressbar"
            aria-valuenow={waitProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Waiting period progress"
          >
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                eligible ? "bg-blood-600" : "bg-blood-400"
              }`}
              style={{ width: `${waitProgress}%` }}
            />
          </div>
          {!eligible && nextDate && (
            <p className="mt-2 text-sm text-stone-600">
              {donor.name.split(" ")[0]} can donate again on{" "}
              <strong className="text-blood-700">{formatDate(nextDate)}</strong> —{" "}
              {daysLeft} {daysLeft === 1 ? "day" : "days"} to go.
            </p>
          )}
          {eligible && donor.lastDonation && (
            <p className="mt-2 text-sm text-stone-600">
              Last donated {formatDate(donor.lastDonation)} — the 3-month wait
              is over, so {donor.name.split(" ")[0]} can donate again today.
            </p>
          )}
        </div>
      </section>


      {/* Eligible-again reminder */}
      <section className="rounded-3xl border border-blood-200 bg-blood-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-stone-900">Eligible-again reminder</h2>
          <ReminderStatusPill status={reminder.status} />
        </div>
        <p className="mt-2 text-sm text-stone-600">
          {reminderHeadline(reminder)}.
          {reminder.status === "waiting" || reminder.status === "due-soon" ? (
            <>
              {" "}
              {ownDonor ? "Your reminder" : "The reminder"} is set for{" "}
              <strong className="text-blood-700">
                {reminder.reminderDate ? formatDate(reminder.reminderDate) : "—"}
              </strong>
              {leadDays > 0
                ? ` (${leadDays} days before the eligible date)`
                : " (on the eligible date)"}
              . Add it to your calendar and your phone will remind you even
              with the hub closed.
            </>
          ) : reminder.status === "ready" ? (
            <>
              {" "}
              {ownDonor
                ? "Check the open requests or the next camp — someone may need your group today."
                : "Patients searching for this group can find this donor now."}
            </>
          ) : (
            <> After a first donation, the hub will count the {MIN_DONATION_GAP_DAYS} days and set the reminder automatically.</>
          )}
          {reminderDismissed && ownDonor && " This reminder is currently dismissed."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(reminder.status === "waiting" || reminder.status === "due-soon") && (
            <button
              type="button"
              onClick={() => downloadCalendarReminder(donor, leadDays)}
              className="rounded-full bg-blood-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blood-700"
            >
              Add to calendar
            </button>
          )}
          {reminder.status === "ready" && (
            <Link
              href="/requests"
              className="rounded-full bg-blood-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blood-700"
            >
              See open requests
            </Link>
          )}
          <Link
            href="/reminders"
            className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            Reminder settings
          </Link>
          {ownDonor &&
            (reminderDismissed ? (
              <button
                type="button"
                onClick={() => restoreReminder(reminder.key)}
                className="rounded-full px-3 py-2 text-sm font-semibold text-blood-700 hover:bg-white"
              >
                Restore reminder
              </button>
            ) : (
              reminder.status !== "waiting" && (
                <button
                  type="button"
                  onClick={() => dismissReminder(reminder.key)}
                  className="rounded-full px-3 py-2 text-sm font-semibold text-stone-500 hover:bg-white hover:text-stone-700"
                >
                  Dismiss
                </button>
              )
            ))}
        </div>
      </section>

      {/* Badges */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">Donor badges</h2>
        <p className="mt-1 text-sm text-stone-500">
          {totalDonations === 0
            ? "No donations yet — the first one earns the First Drop badge."
            : `${totalDonations} ${totalDonations === 1 ? "donation" : "donations"} recorded — up to ${livesHelpedEstimate(donor)} lives helped.`}
          {upcomingBadge && totalDonations > 0 && (
            <>
              {" "}
              {upcomingBadge.threshold - totalDonations} more to earn{" "}
              <strong className="text-blood-700">{upcomingBadge.name}</strong>.
            </>
          )}
          {!upcomingBadge && " Every badge earned — a true legend."}
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DONOR_BADGES.map((b, i) => {
            const earned = totalDonations >= b.threshold;
            return (
              <li
                key={b.id}
                className={`animate-fade-up rounded-2xl border p-4 ${
                  earned
                    ? "border-blood-200 bg-blood-50"
                    : "border-stone-200 bg-stone-50 opacity-70"
                }`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    earned ? "bg-blood-600 text-white" : "bg-stone-200 text-stone-400"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                    <path d="M12 2.5c3.5 4.6 7 8.6 7 12.3a7 7 0 1 1-14 0C5 11.1 8.5 7.1 12 2.5Z" />
                  </svg>
                </span>
                <p className="mt-2.5 font-semibold text-stone-900">{b.name}</p>
                <p className="mt-0.5 text-xs text-stone-500">
                  {earned ? b.description : `Donate ${b.threshold} times to earn this badge`}
                </p>
                <p
                  className={`mt-2 text-xs font-bold uppercase tracking-wide ${
                    earned ? "text-blood-700" : "text-stone-400"
                  }`}
                >
                  {earned ? "Earned" : `${Math.min(totalDonations, b.threshold)} / ${b.threshold}`}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Donation history */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">Donation history</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            No donations recorded yet.
            {ownDonor
              ? " Log your first donation below and it will appear here with a downloadable certificate."
              : " When this donor gives blood, it will appear here."}
          </p>
        ) : (
          <ol className="mt-5 space-y-0">
            {history.map((record, i) => (
              <li key={record.id} className="relative flex gap-4 pb-6 last:pb-0">
                {i < history.length - 1 && (
                  <span className="absolute left-[7px] top-5 h-full w-0.5 bg-blood-100" aria-hidden="true" />
                )}
                <span className="relative mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-blood-600 bg-white" aria-hidden="true" />
                <div className="flex flex-1 flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-stone-900">
                      {formatDate(record.date)}
                      {i === 0 && (
                        <span className="ml-2 rounded-full bg-blood-50 px-2 py-0.5 text-xs font-semibold text-blood-700">
                          Most recent
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-stone-500">
                      {donor.bloodGroup} whole blood
                      {record.location ? ` · ${record.location}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCertificate(donor, record)}
                    className="rounded-full border border-blood-200 bg-white px-4 py-1.5 text-sm font-semibold text-blood-700 hover:bg-blood-50"
                  >
                    Download certificate
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Record a donation (own donors only) */}
      {ownDonor && (
        <section className="rounded-3xl border border-blood-200 bg-blood-50 p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-stone-900">Record a donation</h2>
          <p className="mt-1 text-sm text-stone-600">
            Donated since registering? Log it here — it joins your donation
            history, counts towards your badges, gets a downloadable
            certificate, and the hub works out your next eligible date.
          </p>
          {recorded ? (
            <p className="mt-4 animate-fade-in rounded-xl bg-white px-4 py-3 text-sm font-medium text-blood-700 shadow-sm">
              Donation recorded in your history, and your eligible-again
              reminder is set — your next eligible date is now{" "}
              {nextEligibleDate(donationDate)
                ? formatDate(nextEligibleDate(donationDate)!)
                : "—"}
              .
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <div className="min-w-44 flex-1">
                <label
                  htmlFor="donation-date"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  Donation date
                </label>
                <input
                  id="donation-date"
                  type="date"
                  value={donationDate}
                  max={today}
                  onChange={(e) => setDonationDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="min-w-44 flex-1">
                <label
                  htmlFor="donation-location"
                  className="mb-1.5 block text-sm font-semibold text-stone-700"
                >
                  Where did you donate? <span className="font-normal text-stone-400">(optional)</span>
                </label>
                <input
                  id="donation-location"
                  type="text"
                  value={donationLocation}
                  onChange={(e) => setDonationLocation(e.target.value)}
                  placeholder="e.g. Blood Donation Society camp"
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={handleRecord}
                className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
              >
                Save donation
              </button>
            </div>
          )}
          {error && (
            <p className="mt-3 animate-fade-in rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-blood-700 shadow-sm">
              {error}
            </p>
          )}
        </section>
      )}

      {/* How the 3-month rule works */}
      <section className="rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">How the 3-month rule works</h2>
        <ul className="mt-3 space-y-2 text-sm text-stone-600">
          <li>
            <strong className="text-stone-800">1. Donate.</strong> After a
            whole-blood donation, your body needs time to replace the red blood
            cells.
          </li>
          <li>
            <strong className="text-stone-800">2. Wait 90 days.</strong> The
            hub counts {MIN_DONATION_GAP_DAYS} days from your last donation
            date — that is your next eligible date.
          </li>
          <li>
            <strong className="text-stone-800">3. Donate again.</strong> Once
            the date passes, you show as “Available now” in search, so patients
            can find you.
          </li>
        </ul>
      </section>

      {/* Related links */}
      <section className="flex flex-wrap gap-3">
        <Link
          href={`/search?group=${encodeURIComponent(donor.bloodGroup)}`}
          className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
        >
          More {donor.bloodGroup} donors
        </Link>
        <Link
          href="/requests"
          className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          View blood requests
        </Link>
      </section>
    </div>
  );
}

export default function DonorProfilePage() {
  return (
    <Suspense fallback={<p className="text-sm text-stone-500">Loading profile…</p>}>
      <DonorProfileInner />
    </Suspense>
  );
}
