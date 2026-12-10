// Blood request board: post a request (patient, hospital, blood group,
// units needed, urgency) and browse requests with their status.

"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRequests } from "@/lib/store";
import {
  BLOOD_GROUPS,
  type BloodGroup,
} from "@/lib/donors";
import {
  HOSPITALS,
  MAX_UNITS,
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  URGENCIES,
  URGENCY_LABELS,
  sortRequests,
  type RequestStatus,
  type Urgency,
} from "@/lib/requests";
import RequestCard from "@/components/RequestCard";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

type StatusFilter = RequestStatus | "All";

export default function RequestsPage() {
  const { requests, ready, postRequest, setRequestStatus } = useRequests();

  const [showForm, setShowForm] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [hospital, setHospital] = useState(HOSPITALS[0]);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [unitsNeeded, setUnitsNeeded] = useState(2);
  const [urgency, setUrgency] = useState<Urgency>("urgent");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [posted, setPosted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  const openCount = requests.filter((r) => r.status === "open").length;
  const criticalCount = requests.filter(
    (r) => r.status === "open" && r.urgency === "critical",
  ).length;

  const visible = useMemo(() => {
    const filtered =
      statusFilter === "All"
        ? requests
        : requests.filter((r) => r.status === statusFilter);
    return sortRequests(filtered);
  }, [requests, statusFilter]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (patientName.trim().length < 3) {
      setError("Please enter the patient's name.");
      return;
    }
    if (contactName.trim().length < 3) {
      setError("Please enter a contact person's name.");
      return;
    }
    const phoneDigits = contactPhone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      setError("Please enter a valid contact phone number (10–13 digits).");
      return;
    }
    if (unitsNeeded < 1 || unitsNeeded > MAX_UNITS) {
      setError(`Units needed must be between 1 and ${MAX_UNITS}.`);
      return;
    }
    postRequest({
      patientName: patientName.trim(),
      hospital,
      bloodGroup,
      unitsNeeded,
      urgency,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      notes: notes.trim(),
    });
    setPatientName("");
    setContactName("");
    setContactPhone("");
    setNotes("");
    setUnitsNeeded(2);
    setUrgency("urgent");
    setStatusFilter("All");
    setShowForm(false);
    setPosted(true);
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Blood request board
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {ready
              ? `${openCount} ${openCount === 1 ? "request" : "requests"} open${
                  criticalCount > 0
                    ? ` · ${criticalCount} critical`
                    : ""
                } — donors can see them and reach out.`
              : "Loading requests…"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
        >
          {showForm ? "Hide form" : "+ Post a blood request"}
        </button>
      </div>

      {posted && (
        <p className="animate-fade-in rounded-2xl border border-blood-100 bg-blood-50 px-4 py-3 text-sm font-medium text-blood-700">
          Your request is posted — donors looking for {bloodGroup} blood can
          now see it. Mark it fulfilled once the blood is arranged.
        </p>
      )}

      {/* SOS alert — critical open requests, with a link to their matches */}
      {criticalCount > 0 && (
        <div className="animate-fade-in rounded-3xl bg-blood-600 px-6 py-5 text-white shadow-sm">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
            <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse-dot" />
            SOS — {criticalCount} critical {criticalCount === 1 ? "request needs" : "requests need"} blood now
          </p>
          <ul className="mt-2 space-y-1 text-sm text-blood-100">
            {requests
              .filter((r) => r.status === "open" && r.urgency === "critical")
              .map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/request?id=${encodeURIComponent(r.id)}`}
                    className="font-semibold text-white hover:underline"
                  >
                    {r.patientName} · {r.bloodGroup} · {r.unitsNeeded}{" "}
                    {r.unitsNeeded === 1 ? "unit" : "units"}
                  </Link>{" "}
                  — {r.hospital} · see matching donors
                </li>
              ))}
          </ul>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="animate-fade-up space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="patient-name" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Patient name
              </label>
              <input
                id="patient-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Hassan Ali"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="hospital" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Hospital
              </label>
              <select
                id="hospital"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                className={inputClass}
              >
                {HOSPITALS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="request-group" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Blood group needed
              </label>
              <select
                id="request-group"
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
              <label htmlFor="units" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Units needed
              </label>
              <input
                id="units"
                type="number"
                min={1}
                max={MAX_UNITS}
                value={unitsNeeded}
                onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-stone-700">
                Urgency
              </span>
              <div className="flex gap-2">
                {URGENCIES.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    aria-pressed={urgency === u}
                    className={
                      urgency === u
                        ? "flex-1 rounded-full bg-blood-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm"
                        : "flex-1 rounded-full border border-stone-300 bg-white px-3 py-2.5 text-sm font-semibold text-stone-700 hover:border-blood-300 hover:text-blood-700"
                    }
                  >
                    {URGENCY_LABELS[u]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Contact person
              </label>
              <input
                id="contact-name"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Bilal Ali (brother)"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-stone-700">
                Contact phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className={inputClass}
                autoComplete="tel"
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold text-stone-700">
              Notes <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Surgery tomorrow morning; any extra detail that helps donors."
              rows={2}
              className={`${inputClass} resize-none`}
            />
            <p className="mt-2 text-xs text-stone-400">
              Requests are saved in this browser only (demo mode). Share only
              a phone number you are happy to be contacted on.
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
            Post request
          </button>
        </form>
      )}

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {(["All", ...REQUEST_STATUSES] as const).map((s) => {
          const active = statusFilter === s;
          const count =
            s === "All"
              ? requests.length
              : requests.filter((r) => r.status === s).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              aria-pressed={active}
              className={
                active
                  ? "rounded-full bg-blood-600 px-4 py-2 text-sm font-bold text-white shadow-sm"
                  : "rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:border-blood-300 hover:text-blood-700"
              }
            >
              {s === "All" ? "All requests" : REQUEST_STATUS_LABELS[s]}
              <span className="ml-1.5 font-medium opacity-70">· {count}</span>
            </button>
          );
        })}
      </div>

      {/* Request list */}
      <section>
        {!ready ? (
          <p className="text-sm text-stone-500">Loading requests…</p>
        ) : visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 p-8 text-center">
            <p className="font-semibold text-stone-800">
              No {statusFilter === "All" ? "" : `${REQUEST_STATUS_LABELS[statusFilter].toLowerCase()} `}requests
            </p>
            <p className="mt-1 text-sm text-stone-500">
              {statusFilter === "open"
                ? "No open requests right now — post one if someone needs blood."
                : "Try a different status filter."}
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-5 rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
            >
              Post a blood request
            </button>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((request, i) => (
              <RequestCard
                key={request.id}
                request={request}
                index={i}
                onStatusChange={setRequestStatus}
              />
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-sm text-stone-500">
        A donor with the right blood group?{" "}
        <Link href="/search" className="font-semibold text-blood-700 hover:underline">
          Find donors
        </Link>{" "}
        or{" "}
        <Link href="/register" className="font-semibold text-blood-700 hover:underline">
          register as one
        </Link>
        .
      </p>
    </div>
  );
}
