"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDonors } from "@/lib/store";
import {
  BLOOD_GROUPS,
  daysUntilEligible,
  formatDate,
  isEligible,
  nextEligibleDate,
  type Donor,
} from "@/lib/donors";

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

function EligibilityBadge({ donor }: { donor: Donor }) {
  if (isEligible(donor.lastDonation)) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blood-50 px-2.5 py-1 text-xs font-semibold text-blood-700">
        <span className="h-1.5 w-1.5 rounded-full bg-blood-600 animate-pulse-dot" />
        Available now
      </span>
    );
  }
  const days = daysUntilEligible(donor.lastDonation);
  const next = nextEligibleDate(donor.lastDonation);
  return (
    <span
      className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600"
      title={next ? `Eligible again on ${formatDate(next)}` : undefined}
    >
      Eligible in {days} {days === 1 ? "day" : "days"}
    </span>
  );
}

function DonorCard({ donor, index }: { donor: Donor; index: number }) {
  return (
    <li
      className="animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-stone-900">{donor.name}</p>
          <p className="text-sm text-stone-500">
            {donor.city} · {donor.campus}
          </p>
        </div>
        <span className="rounded-lg bg-blood-600 px-2.5 py-1 text-sm font-bold text-white">
          {donor.bloodGroup}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <EligibilityBadge donor={donor} />
        <span className="text-xs text-stone-400">
          {donor.lastDonation
            ? `Last donation ${formatDate(donor.lastDonation)}`
            : "First-time donor"}
        </span>
      </div>
    </li>
  );
}

export default function HomePage() {
  const { donors, ready } = useDonors();
  const available = donors.filter((d) => isEligible(d.lastDonation)).length;
  const groupsCovered = new Set(donors.map((d) => d.bloodGroup)).size;
  const citiesCovered = new Set(donors.map((d) => d.city)).size;

  const donorsCount = useCountUp(donors.length);
  const availableCount = useCountUp(available);
  const groupsCount = useCountUp(groupsCovered);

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
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { value: donorsCount, label: "Registered donors" },
          { value: availableCount, label: "Available now" },
          { value: groupsCount, label: "Blood groups covered", suffix: ` / ${BLOOD_GROUPS.length}` },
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

      {/* Blood groups */}
      <section className="animate-fade-up stagger-2">
        <h2 className="text-lg font-bold text-stone-900">Find by blood group</h2>
        <p className="mt-1 text-sm text-stone-500">
          Search and filters arrive tomorrow — today, pick a group to see who is listed.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {BLOOD_GROUPS.map((group) => {
            const count = donors.filter((d) => d.bloodGroup === group).length;
            return (
              <span
                key={group}
                className="rounded-full border border-blood-200 bg-blood-50 px-4 py-2 text-sm font-bold text-blood-700"
              >
                {group}
                <span className="ml-1.5 font-medium text-blood-400">· {count}</span>
              </span>
            );
          })}
        </div>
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
              text: "After donating, wait 3 months — the hub tracks when you are eligible again.",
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
