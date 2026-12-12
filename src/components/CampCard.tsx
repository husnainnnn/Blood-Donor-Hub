// Shared donation-camp card with RSVP (used on the camps page).

"use client";

import { useState, type FormEvent } from "react";
import { BLOOD_GROUPS, formatDate, type BloodGroup } from "@/lib/donors";
import {
  campWhenLabel,
  formatCampTime,
  isUpcomingCamp,
  type BloodCamp,
} from "@/lib/camps";
import { useCamps } from "@/lib/store";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

export default function CampCard({ camp, index }: { camp: BloodCamp; index: number }) {
  const { rsvps, rsvpToCamp, cancelRsvp, hasRsvpd } = useCamps();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [error, setError] = useState("");

  const upcoming = isUpcomingCamp(camp);
  const myRsvp = rsvps.find((r) => r.campId === camp.id) ?? null;
  const going = camp.rsvpBaseline + (myRsvp ? 1 : 0);
  const targetProgress = Math.min(100, Math.round((going / Math.max(1, camp.targetUnits)) * 100));

  function handleRsvp(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError("Please enter your name so the organisers can expect you.");
      return;
    }
    setError("");
    rsvpToCamp(camp.id, name.trim(), bloodGroup);
    setShowForm(false);
  }

  return (
    <li
      className={`animate-fade-up rounded-3xl border bg-white p-5 shadow-sm sm:p-6 ${
        upcoming ? "border-stone-200" : "border-stone-200 opacity-75"
      }`}
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900">{camp.title}</h3>
          <p className="mt-0.5 text-sm text-stone-500">
            {camp.organiser} · {camp.city}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
            upcoming ? "bg-blood-600 text-white" : "bg-stone-100 text-stone-500"
          }`}
        >
          {campWhenLabel(camp)}
        </span>
      </div>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div className="rounded-2xl bg-stone-50 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Date</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{formatDate(camp.date)}</dd>
        </div>
        <div className="rounded-2xl bg-stone-50 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Time</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">
            {formatCampTime(camp.startTime, camp.endTime)}
          </dd>
        </div>
        <div className="rounded-2xl bg-stone-50 p-3.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">Venue</dt>
          <dd className="mt-0.5 font-semibold text-stone-900">{camp.venue}</dd>
        </div>
      </dl>

      {camp.description && <p className="mt-3 text-sm text-stone-600">{camp.description}</p>}

      {/* RSVP count towards the camp target */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs font-medium text-stone-500">
          <span>
            <strong className="text-blood-700">{going}</strong>{" "}
            {upcoming ? "donors going" : "donors came"} · target {camp.targetUnits} units
          </span>
          <span>{targetProgress}%</span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-stone-100"
          role="progressbar"
          aria-valuenow={targetProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="RSVPs towards camp target"
        >
          <div
            className="h-full rounded-full bg-blood-600 transition-all duration-700"
            style={{ width: `${targetProgress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <p className="text-xs text-stone-500">
          Contact: {camp.contactName} · {camp.contactPhone}
          {camp.seed && <span className="ml-1 text-stone-400">(demo)</span>}
        </p>

        {upcoming &&
          (myRsvp ? (
            <span className="flex flex-wrap items-center gap-2">
              <span className="animate-pop-in rounded-full bg-green-50 px-3.5 py-1.5 text-xs font-semibold text-green-700">
                You are going, {myRsvp.name.split(" ")[0]} ({myRsvp.bloodGroup})
              </span>
              <button
                type="button"
                onClick={() => cancelRsvp(camp.id)}
                className="rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
              >
                Cancel RSVP
              </button>
            </span>
          ) : (
            !showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="rounded-full bg-blood-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blood-700"
              >
                RSVP — I will donate
              </button>
            )
          ))}
      </div>

      {upcoming && showForm && !hasRsvpd(camp.id) && (
        <form
          onSubmit={handleRsvp}
          className="animate-fade-in mt-4 space-y-3 rounded-2xl border border-blood-100 bg-blood-50 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`rsvp-name-${camp.id}`}
                className="mb-1.5 block text-sm font-semibold text-stone-700"
              >
                Your name
              </label>
              <input
                id={`rsvp-name-${camp.id}`}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ahmed Raza"
                className={inputClass}
                autoComplete="name"
              />
            </div>
            <div>
              <label
                htmlFor={`rsvp-group-${camp.id}`}
                className="mb-1.5 block text-sm font-semibold text-stone-700"
              >
                Blood group
              </label>
              <select
                id={`rsvp-group-${camp.id}`}
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className={inputClass}
              >
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="text-sm font-medium text-blood-700">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-full bg-blood-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blood-700"
            >
              Confirm RSVP
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              Not now
            </button>
          </div>
          <p className="text-xs text-stone-500">
            Your RSVP is saved in this browser only (demo mode) — it helps the
            organisers plan beds, bags and refreshments.
          </p>
        </form>
      )}
    </li>
  );
}
