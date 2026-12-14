"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCamps, useDonors, useReminders, useRequests } from "@/lib/store";
import {
  actionableReminders,
  buildReminders,
  reminderHeadline,
} from "@/lib/reminders";
import { BLOOD_GROUPS, isEligible } from "@/lib/donors";
import { donationCount, rankDonors } from "@/lib/donations";
import { FACILITIES } from "@/lib/hospitals";
import { campWhenLabel, formatCampTime, isUpcomingCamp, sortCamps } from "@/lib/camps";
import { formatDate } from "@/lib/donors";
import DonorCard from "@/components/DonorCard";

function useCountUp(target: number, durationMs = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return value;
}

export default function HomePage() {
  const { donors, ready } = useDonors();
  const { requests } = useRequests();
  const { camps } = useCamps();
  const { leadDays, dismissed } = useReminders();
  const ownDue = actionableReminders(
    buildReminders(
      donors.filter((d) => !d.seed),
      leadDays,
    ),
  ).filter((r) => !dismissed.includes(r.key));
  const nextWaiting = buildReminders(donors, leadDays).find(
    (r) => r.status === "waiting" || r.status === "due-soon",
  );
  const nextCamp = sortCamps(camps).find((c) => isUpcomingCamp(c)) ?? null;
  const openRequests = requests.filter((r) => r.status === "open");
  const criticalRequests = openRequests.filter((r) => r.urgency === "critical");
  const available = donors.filter((d) => isEligible(d.lastDonation)).length;
  const groupsCovered = new Set(donors.map((d) => d.bloodGroup)).size;
  const citiesCovered = new Set(donors.map((d) => d.city)).size;
  const totalDonations = donors.reduce((sum, d) => sum + donationCount(d), 0);
  const topDonor = rankDonors(donors)[0] ?? null;

  const donorsCount = useCountUp(donors.length);
  const availableCount = useCountUp(available);
  const groupsCount = useCountUp(groupsCovered);
  const donationsCount = useCountUp(totalDonations);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="animate-fade-up rounded-3xl bg-blood-600 px-6 py-10 text-white sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-blood-200">
          For students &amp; the Blood Donation Society
        </p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
          One donation can save up to three lives.
        </h1>
        <p className="mt-3 max-w-xl text-blood-100">
          Find a donor by blood group in minutes, or register yourself so
          someone in need can find you when it matters most.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-blood-700 shadow-sm hover:bg-blood-50"
          >
            Register as a donor
          </Link>
          <a
            href="#donors"
            className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Browse donors
          </a>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[
          { value: donorsCount, label: "Registered donors" },
          { value: availableCount, label: "Available now" },
          { value: groupsCount, label: "Blood groups covered", suffix: ` / ${BLOOD_GROUPS.length}` },
          { value: donationsCount, label: "Donations recorded" },
        ].map((stat, i) => (
          <div
            key={stat.label}
            className={`animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 text-center shadow-sm stagger-${i + 1}`}
          >
            <p className="text-2xl font-bold text-blood-600 sm:text-3xl">
              {stat.value}
              {stat.suffix ?? ""}
            </p>
            <p className="mt-1 text-xs font-medium text-stone-500 sm:text-sm">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Open blood requests — SOS alert when a critical request is open */}
      {openRequests.length > 0 && (
        <section
          className={`animate-fade-up stagger-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border px-6 py-5 ${
            criticalRequests.length > 0
              ? "border-blood-500 bg-blood-600 text-white shadow-sm"
              : "border-blood-200 bg-blood-50"
          }`}
        >
          <div>
            <p
              className={`flex items-center gap-2 text-sm font-bold ${
                criticalRequests.length > 0 ? "text-white" : "text-blood-700"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full animate-pulse-dot ${
                  criticalRequests.length > 0 ? "bg-white" : "bg-blood-600"
                }`}
              />
              {criticalRequests.length > 0
                ? `SOS — ${criticalRequests.length} critical ${criticalRequests.length === 1 ? "request needs" : "requests need"} blood now`
                : `${openRequests.length} ${openRequests.length === 1 ? "blood request" : "blood requests"} open`}
            </p>
            {criticalRequests.length > 0 ? (
              <ul className="mt-2 space-y-1 text-sm text-blood-100">
                {criticalRequests.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/request?id=${encodeURIComponent(r.id)}`}
                      className="font-semibold text-white hover:underline"
                    >
                      {r.patientName} · {r.bloodGroup} · {r.unitsNeeded}{" "}
                      {r.unitsNeeded === 1 ? "unit" : "units"}
                    </Link>{" "}
                    — {r.hospital}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-stone-600">
                Patients in Faisalabad and nearby cities are waiting for a
                donor right now.
              </p>
            )}
          </div>
          <Link
            href="/requests"
            className={`rounded-full px-5 py-2.5 text-sm font-semibold ${
              criticalRequests.length > 0
                ? "bg-white text-blood-700 hover:bg-blood-50"
                : "bg-blood-600 text-white hover:bg-blood-700"
            }`}
          >
            View requests
          </Link>
        </section>
      )}

      {/* Next donation camp */}
      {nextCamp && (
        <section className="animate-fade-up stagger-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blood-200 bg-white px-6 py-5 shadow-sm">
          <div>
            <p className="text-sm font-bold text-blood-700">
              Next donation camp — {campWhenLabel(nextCamp).toLowerCase()}
            </p>
            <p className="mt-1 font-semibold text-stone-900">{nextCamp.title}</p>
            <p className="mt-0.5 text-sm text-stone-500">
              {formatDate(nextCamp.date)} · {formatCampTime(nextCamp.startTime, nextCamp.endTime)} ·{" "}
              {nextCamp.venue}
            </p>
          </div>
          <Link
            href="/camps"
            className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            View camps &amp; RSVP
          </Link>
        </section>
      )}

      {/* Eligible-again reminders */}
      <section className="animate-fade-up stagger-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blood-200 bg-blood-50 px-6 py-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-blood-700">
            <span className="h-2 w-2 rounded-full bg-blood-600 animate-pulse-dot" />
            {ownDue.length > 0
              ? `${ownDue.length} eligible-again ${ownDue.length === 1 ? "reminder" : "reminders"} due`
              : "Eligible-again reminders"}
          </p>
          <p className="mt-1 max-w-xl text-sm text-stone-600">
            {ownDue.length > 0
              ? reminderHeadline(ownDue[0]) +
                (ownDue.length > 1 ? ` — and ${ownDue.length - 1} more.` : ".")
              : nextWaiting
                ? `The hub counts the 90 days after every donation and reminds donors when they can give again. Next up: ${reminderHeadline(nextWaiting)}.`
                : "The hub counts the 90 days after every donation and reminds donors when they can give again."}
          </p>
        </div>
        <Link
          href="/reminders"
          className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
        >
          View reminders
        </Link>
      </section>

      {/* Blood groups */}
      <section className="animate-fade-up stagger-2">
        <h2 className="text-lg font-bold text-stone-900">Find by blood group</h2>
        <p className="mt-1 text-sm text-stone-500">
          Tap a group to search donors — filter further by city, campus and
          availability.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {BLOOD_GROUPS.map((group) => {
            const count = donors.filter((d) => d.bloodGroup === group).length;
            return (
              <Link
                key={group}
                href={`/search?group=${encodeURIComponent(group)}`}
                className="rounded-full border border-blood-200 bg-blood-50 px-4 py-2 text-sm font-bold text-blood-700 hover:bg-blood-100"
              >
                {group}
                <span className="ml-1.5 font-medium text-blood-400">· {count}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Guide: compatibility, hospitals, leaderboard */}
      <section className="animate-fade-up stagger-3 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Link
          href="/guide#compatibility"
          className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm hover:border-blood-200"
        >
          <p className="font-bold text-stone-900">Who can donate to whom?</p>
          <p className="mt-1 text-sm text-stone-500">
            Interactive compatibility chart — O- gives to everyone, AB+
            receives from everyone.
          </p>
          <p className="mt-3 text-sm font-semibold text-blood-700">
            Check your group →
          </p>
        </Link>
        <Link
          href="/guide#hospitals"
          className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm hover:border-blood-200"
        >
          <p className="font-bold text-stone-900">Hospitals &amp; blood banks</p>
          <p className="mt-1 text-sm text-stone-500">
            {FACILITIES.length} places our requests and camps work with, in
            Faisalabad, Lahore, Karachi and Islamabad.
          </p>
          <p className="mt-3 text-sm font-semibold text-blood-700">
            Browse the directory →
          </p>
        </Link>
        <Link
          href="/guide#leaderboard"
          className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm hover:border-blood-200"
        >
          <p className="font-bold text-stone-900">Top donors</p>
          <p className="mt-1 text-sm text-stone-500">
            {topDonor
              ? `${topDonor.donor.name} leads with ${topDonor.donations} donations — up to ${topDonor.livesHelped} lives helped.`
              : "The donors who keep showing up, ranked by donations."}
          </p>
          <p className="mt-3 text-sm font-semibold text-blood-700">
            See the leaderboard →
          </p>
        </Link>
      </section>

      {/* Donor list */}
      <section id="donors" className="animate-fade-up stagger-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Registered donors</h2>
            <p className="mt-1 text-sm text-stone-500">
              {citiesCovered} {citiesCovered === 1 ? "city" : "cities"} covered · demo donors shown
              with fictional details.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-full bg-blood-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blood-700"
          >
            + Register
          </Link>
        </div>
        {!ready ? (
          <p className="mt-4 text-sm text-stone-500">Loading donors…</p>
        ) : donors.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
            No donors yet — be the first to register.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor, i) => (
              <DonorCard key={donor.id} donor={donor} index={i} />
            ))}
          </ul>
        )}
      </section>

      {/* How it works */}
      <section className="animate-fade-up stagger-4 rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Register",
              text: "Add your blood group, city and last donation date. It takes under a minute.",
            },
            {
              step: "2",
              title: "Get found",
              text: "Patients and families search by blood group and city, and reach out when they need you.",
            },
            {
              step: "3",
              title: "Donate & repeat",
              text: "After donating, wait 3 months — the hub reminds you the moment you are eligible again.",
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
      </section>
    </div>
  );
}
