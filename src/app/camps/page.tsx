// Donation camps: upcoming camps with RSVP, past camps, and a form
// for societies to list their own camp (localStorage demo mode).

"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CITIES } from "@/lib/donors";
import { isUpcomingCamp, sortCamps } from "@/lib/camps";
import { useCamps } from "@/lib/store";
import CampCard from "@/components/CampCard";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

type CampFilter = "upcoming" | "past" | "all";

export default function CampsPage() {
  const { camps, rsvps, ready, addCamp } = useCamps();
  const [filter, setFilter] = useState<CampFilter>("upcoming");
  const [showForm, setShowForm] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [organiser, setOrganiser] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState(CITIES[0]);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("16:00");
  const [targetUnits, setTargetUnits] = useState("50");
  const [description, setDescription] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  const today = new Date().toISOString().slice(0, 10);
  const sorted = useMemo(() => sortCamps(camps), [camps]);
  const upcoming = sorted.filter((c) => isUpcomingCamp(c));
  const past = sorted.filter((c) => !isUpcomingCamp(c));
  const visible = filter === "upcoming" ? upcoming : filter === "past" ? past : sorted;
  const myRsvpCount = rsvps.length;

  function handleAddCamp(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (title.trim().length < 4) return setError("Please give the camp a title.");
    if (organiser.trim().length < 3) return setError("Please enter who is organising the camp.");
    if (venue.trim().length < 4) return setError("Please enter the venue.");
    if (!date) return setError("Please pick the camp date.");
    if (date < today) return setError("The camp date cannot be in the past.");
    if (!startTime || !endTime || endTime <= startTime)
      return setError("Please set an end time after the start time.");
    const target = Number(targetUnits);
    if (!Number.isInteger(target) || target < 1 || target > 1000)
      return setError("Target units must be between 1 and 1000.");
    if (contactName.trim().length < 3) return setError("Please enter a contact name.");
    const phoneDigits = contactPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13)
      return setError("Please enter a valid contact phone number (10–13 digits).");

    addCamp({
      title: title.trim(),
      organiser: organiser.trim(),
      venue: venue.trim(),
      city,
      date,
      startTime,
      endTime,
      description: description.trim(),
      targetUnits: target,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
    });
    setAdded(true);
    setShowForm(false);
    setFilter("upcoming");
    setTitle("");
    setOrganiser("");
    setVenue("");
    setDate("");
    setDescription("");
    setContactName("");
    setContactPhone("");
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Donation camps</h1>
          <p className="mt-1 max-w-xl text-sm text-stone-500">
            Camps run by the Blood Donation Society and partner campuses.
            RSVP so the organisers know how many donors to expect —{" "}
            {upcoming.length} upcoming {upcoming.length === 1 ? "camp" : "camps"}
            {myRsvpCount > 0 &&
              `, and you are going to ${myRsvpCount} of them`}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setAdded(false);
          }}
          className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
        >
          {showForm ? "Close form" : "+ Organise a camp"}
        </button>
      </div>

      {added && (
        <p className="animate-pop-in rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-800">
          Your camp is listed below. Share the page so donors can RSVP.
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleAddCamp}
          className="animate-fade-in space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-stone-900">Organise a camp</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="camp-title" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Camp title
              </label>
              <input id="camp-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Spring Blood Donation Camp" className={inputClass} />
            </div>
            <div>
              <label htmlFor="camp-organiser" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Organiser
              </label>
              <input id="camp-organiser" type="text" value={organiser} onChange={(e) => setOrganiser(e.target.value)} placeholder="e.g. Blood Donation Society" className={inputClass} />
            </div>
            <div>
              <label htmlFor="camp-venue" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Venue
              </label>
              <input id="camp-venue" type="text" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="e.g. Main Auditorium" className={inputClass} />
            </div>
            <div>
              <label htmlFor="camp-city" className="mb-1.5 block text-sm font-semibold text-stone-700">
                City
              </label>
              <select id="camp-city" value={city} onChange={(e) => setCity(e.target.value)} className={inputClass}>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="camp-date" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Date
              </label>
              <input id="camp-date" type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="camp-start" className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Starts
                </label>
                <input id="camp-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="camp-end" className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Ends
                </label>
                <input id="camp-end" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <label htmlFor="camp-target" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Target units
              </label>
              <input id="camp-target" type="number" min={1} max={1000} value={targetUnits} onChange={(e) => setTargetUnits(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="camp-contact-name" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Contact name
              </label>
              <input id="camp-contact-name" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="e.g. Society desk" className={inputClass} />
            </div>
            <div>
              <label htmlFor="camp-contact-phone" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Contact phone
              </label>
              <input id="camp-contact-phone" type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="03XX-XXXXXXX" className={inputClass} autoComplete="tel" />
            </div>
          </div>
          <div>
            <label htmlFor="camp-description" className="mb-1.5 block text-sm font-semibold text-stone-700">
              Description <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea id="camp-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Who is it for? Any blood groups especially needed? What should donors bring?" className={inputClass} />
          </div>
          {error && (
            <p className="animate-fade-in rounded-xl bg-blood-50 px-3.5 py-2.5 text-sm font-medium text-blood-700">
              {error}
            </p>
          )}
          <button type="submit" className="rounded-full bg-blood-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blood-700">
            List this camp
          </button>
          <p className="text-xs text-stone-400">
            Demo mode: camps you add are saved in this browser only.
          </p>
        </form>
      )}

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter camps">
        {(
          [
            { value: "upcoming", label: `Upcoming (${upcoming.length})` },
            { value: "past", label: `Past (${past.length})` },
            { value: "all", label: `All (${sorted.length})` },
          ] as { value: CampFilter; label: string }[]
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={
              filter === option.value
                ? "rounded-full bg-blood-600 px-4 py-1.5 text-sm font-semibold text-white"
                : "rounded-full border border-stone-300 bg-white px-4 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            }
          >
            {option.label}
          </button>
        ))}
      </div>

      {!ready ? (
        <p className="text-sm text-stone-500">Loading camps…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 p-8 text-center">
          <p className="font-semibold text-stone-800">
            {filter === "past" ? "No past camps yet" : "No upcoming camps"}
          </p>
          <p className="mt-1 text-sm text-stone-500">
            {filter === "past"
              ? "Camps that have been held will appear here."
              : "Organise the next one with the button above — donors can RSVP right away."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {visible.map((camp, i) => (
            <CampCard key={camp.id} camp={camp} index={i} />
          ))}
        </ul>
      )}

      {/* Before you donate */}
      <section className="rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-stone-900">Before you donate at a camp</h2>
        <ul className="mt-3 space-y-2 text-sm text-stone-600">
          <li>
            <strong className="text-stone-800">Eat and drink.</strong> Have a
            proper meal and plenty of water in the hours before donating.
          </li>
          <li>
            <strong className="text-stone-800">Check the 3-month rule.</strong>{" "}
            If you donated in the last 90 days, wait for the next camp — your
            profile page shows your next eligible date.
          </li>
          <li>
            <strong className="text-stone-800">Bring ID.</strong> A student card
            or CNIC helps the camp team register your donation.
          </li>
        </ul>
      </section>
    </div>
  );
}
