"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useDonors } from "@/lib/store";
import {
  BLOOD_GROUPS,
  CAMPUSES,
  CITIES,
  formatDate,
  isEligible,
  nextEligibleDate,
  type BloodGroup,
} from "@/lib/donors";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

export default function RegisterPage() {
  const { registerDonor } = useDonors();
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [city, setCity] = useState(CITIES[0]);
  const [campus, setCampus] = useState(CAMPUSES[0]);
  const [phone, setPhone] = useState("");
  const [lastDonation, setLastDonation] = useState("");
  const [neverDonated, setNeverDonated] = useState(false);
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<null | {
    id: string;
    name: string;
    bloodGroup: BloodGroup;
    eligible: boolean;
    nextDate: Date | null;
  }>(null);

  const today = new Date().toISOString().slice(0, 10);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      setError("Please enter your full name.");
      return;
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setError("Please enter a valid phone number (10–13 digits).");
      return;
    }
    if (!neverDonated && !lastDonation) {
      setError("Please pick your last donation date, or tick “I have never donated”.");
      return;
    }
    if (!neverDonated && lastDonation > today) {
      setError("Last donation date cannot be in the future.");
      return;
    }
    const donation = neverDonated ? null : lastDonation;
    const donor = registerDonor({
      name: trimmedName,
      bloodGroup,
      city,
      campus,
      phone: phone.trim(),
      whatsappConsent,
      lastDonation: donation,
    });
    setSaved({
      id: donor.id,
      name: trimmedName,
      bloodGroup,
      eligible: isEligible(donation),
      nextDate: nextEligibleDate(donation),
    });
  }

  function resetForm() {
    setSaved(null);
    setName("");
    setPhone("");
    setLastDonation("");
    setNeverDonated(false);
    setWhatsappConsent(false);
  }

  if (saved) {
    return (
      <div className="mx-auto max-w-xl animate-pop-in rounded-3xl border border-blood-100 bg-blood-50 p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blood-600 text-white">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-7 w-7" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Thank you, {saved.name}!
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          You are registered as a <strong className="text-blood-700">{saved.bloodGroup}</strong>{" "}
          donor. Patients looking for {saved.bloodGroup} blood can now find you.
        </p>
        <p className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm text-stone-700 shadow-sm">
          {saved.eligible
            ? "You are eligible to donate right now."
            : saved.nextDate
              ? `You will be eligible to donate again on ${formatDate(saved.nextDate)} (3-month rule). Your eligible-again reminder is set — add it to your calendar from the reminders page.`
              : "You are eligible to donate."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/donor?id=${encodeURIComponent(saved.id)}`}
            className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            View your profile
          </Link>
          <Link
            href="/reminders"
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            Your reminders
          </Link>
          <Link
            href="/"
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            View donors
          </Link>
          <button
            type="button"
            onClick={resetForm}
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
          >
            Register another donor
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl animate-fade-up">
      <h1 className="text-2xl font-bold text-stone-900">Register as a donor</h1>
      <p className="mt-1 text-sm text-stone-500">
        Your details are saved in this browser only (demo mode). Share only the
        phone number you are happy to be contacted on.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-stone-700">
            Full name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ahmed Raza"
            className={inputClass}
            autoComplete="name"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="blood-group" className="mb-1.5 block text-sm font-semibold text-stone-700">
              Blood group
            </label>
            <select
              id="blood-group"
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
          <div>
            <label htmlFor="city" className="mb-1.5 block text-sm font-semibold text-stone-700">
              City
            </label>
            <select
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputClass}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="campus" className="mb-1.5 block text-sm font-semibold text-stone-700">
            Campus / organisation
          </label>
          <select
            id="campus"
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            className={inputClass}
          >
            {CAMPUSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-stone-700">
            Phone number
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03XX-XXXXXXX"
            className={inputClass}
            autoComplete="tel"
          />
        </div>

        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-700">
            <input
              type="checkbox"
              checked={whatsappConsent}
              onChange={(e) => setWhatsappConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-green-600"
            />
            <span>
              <strong className="font-semibold">WhatsApp connect (optional).</strong>{" "}
              I agree that patients and families may contact me on WhatsApp at
              the number above when they need my blood group. A WhatsApp button
              will appear on my donor card and profile. Leave this unticked if
              you would rather only be reached by phone call.
            </span>
          </label>
        </div>

        <div>
          <label htmlFor="last-donation" className="mb-1.5 block text-sm font-semibold text-stone-700">
            Last donation date
          </label>
          <input
            id="last-donation"
            type="date"
            value={lastDonation}
            max={today}
            disabled={neverDonated}
            onChange={(e) => setLastDonation(e.target.value)}
            className={`${inputClass} disabled:bg-stone-100 disabled:text-stone-400`}
          />
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-stone-600">
            <input
              type="checkbox"
              checked={neverDonated}
              onChange={(e) => {
                setNeverDonated(e.target.checked);
                if (e.target.checked) setLastDonation("");
              }}
              className="h-4 w-4 accent-red-600"
            />
            I have never donated blood
          </label>
          <p className="mt-2 text-xs text-stone-400">
            Donors must wait at least 3 months between donations — the hub works
            out your next eligible date automatically.
          </p>
        </div>

        {error && (
          <p className="animate-fade-in rounded-xl bg-blood-50 px-3.5 py-2.5 text-sm font-medium text-blood-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-full bg-blood-600 py-3 text-sm font-bold text-white hover:bg-blood-700"
        >
          Register as a donor
        </button>
      </form>
    </div>
  );
}
