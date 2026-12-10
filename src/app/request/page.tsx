// Request detail + matching donors: one request, every donor who can
// give that blood group — available now first, then compatible donors
// still inside their 3-month wait. Critical open requests get an SOS
// banner. Deep-linkable: /request?id=req-seed-1 (query param, so it
// works in the static export).

"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useDonors, useRequests } from "@/lib/store";
import {
  daysUntilEligible,
  formatDate,
  type BloodGroup,
} from "@/lib/donors";
import {
  REQUEST_STATUS_LABELS,
  URGENCY_LABELS,
  type RequestStatus,
} from "@/lib/requests";
import { DONOR_GROUPS_FOR, findMatches, isSos } from "@/lib/matching";
import DonorCard from "@/components/DonorCard";

function RequestDetailInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { requests, ready, setRequestStatus } = useRequests();
  const { donors, ready: donorsReady } = useDonors();
  const request = requests.find((r) => r.id === id) ?? null;

  if (!ready || !donorsReady) {
    return <p className="text-sm text-stone-500">Loading request…</p>;
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-xl animate-fade-up rounded-3xl border border-dashed border-stone-300 p-8 text-center">
        <p className="font-semibold text-stone-800">Request not found</p>
        <p className="mt-1 text-sm text-stone-500">
          This request may have been removed, or the link is from another
          browser (your own requests live only on the device where you
          posted them).
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/requests"
            className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Back to the board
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

  const sos = isSos(request);
  const matches = findMatches(request, donors);
  const compatibleGroups: BloodGroup[] = DONOR_GROUPS_FOR[request.bloodGroup];
  const isLocal = !request.seed;
  const canChangeStatus = isLocal && request.status !== "open";

  return (
    <div className="mx-auto max-w-3xl animate-fade-up space-y-6">
      {sos && (
        <div className="animate-fade-in rounded-3xl bg-blood-600 px-6 py-5 text-white shadow-sm">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
            <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse-dot" />
            SOS — blood needed now
          </p>
          <p className="mt-2 text-lg font-bold leading-snug">
            {request.patientName} needs {request.unitsNeeded}{" "}
            {request.unitsNeeded === 1 ? "unit" : "units"} of{" "}
            {request.bloodGroup} blood at {request.hospital}.
          </p>
          <p className="mt-1 text-sm text-blood-100">
            If your blood group matches, please contact{" "}
            {request.contactName} on {request.contactPhone} right away.
          </p>
        </div>
      )}

      {/* Request summary */}
      <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">
              {request.patientName}
            </h1>
            <p className="mt-1 text-sm text-stone-500">{request.hospital}</p>
          </div>
          <span className="shrink-0 rounded-lg bg-blood-600 px-3 py-1.5 text-base font-bold text-white">
            {request.bloodGroup}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-blood-50 px-2.5 py-1 text-xs font-semibold text-blood-700">
            {URGENCY_LABELS[request.urgency]}
          </span>
          <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600">
            {REQUEST_STATUS_LABELS[request.status]}
          </span>
          <span className="text-xs font-medium text-stone-500">
            {request.unitsNeeded} {request.unitsNeeded === 1 ? "unit" : "units"} needed
          </span>
          <span className="text-xs text-stone-400">
            Posted {formatDate(request.postedAt)}
          </span>
        </div>
        {request.notes && (
          <p className="mt-4 text-sm text-stone-600">{request.notes}</p>
        )}
        <p className="mt-4 border-t border-stone-100 pt-4 text-sm text-stone-600">
          Contact: <span className="font-semibold text-stone-800">{request.contactName}</span> ·{" "}
          {request.contactPhone}
        </p>
        {isLocal && request.status === "open" && (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setRequestStatus(request.id, "fulfilled" as RequestStatus)}
              className="rounded-full bg-blood-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blood-700"
            >
              Mark fulfilled
            </button>
            <button
              type="button"
              onClick={() => setRequestStatus(request.id, "cancelled" as RequestStatus)}
              className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50"
            >
              Cancel request
            </button>
          </div>
        )}
        {canChangeStatus && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setRequestStatus(request.id, "open" as RequestStatus)}
              className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50"
            >
              Reopen request
            </button>
          </div>
        )}
      </section>

      {/* Matching donors */}
      {request.status === "open" ? (
        <>
          <section>
            <h2 className="text-lg font-bold text-stone-900">
              Matching donors — available now ({matches.eligible.length})
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Donors with a compatible blood group for {request.bloodGroup}:{" "}
              {compatibleGroups.join(", ")}. Same-city donors are listed
              first.
            </p>
            {matches.eligible.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-stone-300 p-8 text-center">
                <p className="font-semibold text-stone-800">
                  No matching donors available right now
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Nobody with a compatible group ({compatibleGroups.join(", ")})
                  is currently eligible. Registering takes under a minute —
                  you could be the match.
                </p>
                <Link
                  href="/register"
                  className="mt-5 inline-block rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
                >
                  Register as a donor
                </Link>
              </div>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {matches.eligible.map((donor, i) => (
                  <DonorCard key={donor.id} donor={donor} index={i} />
                ))}
              </ul>
            )}
          </section>

          {matches.notYetEligible.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-stone-900">
                Compatible, eligible soon ({matches.notYetEligible.length})
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                These donors have the right blood group but are still inside
                their 3-month waiting period.
              </p>
              <ul className="mt-4 space-y-2">
                {matches.notYetEligible.map((donor) => (
                  <li
                    key={donor.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm shadow-sm"
                  >
                    <Link
                      href={`/donor?id=${encodeURIComponent(donor.id)}`}
                      className="font-semibold text-stone-900 hover:text-blood-700 hover:underline"
                    >
                      {donor.name}
                    </Link>
                    <span className="text-xs text-stone-500">
                      {donor.bloodGroup} · {donor.city} · eligible in{" "}
                      {daysUntilEligible(donor.lastDonation)}{" "}
                      {daysUntilEligible(donor.lastDonation) === 1 ? "day" : "days"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <section className="rounded-3xl border border-stone-200 bg-stone-50 p-6 text-center">
          <p className="font-semibold text-stone-800">
            This request is {REQUEST_STATUS_LABELS[request.status].toLowerCase()}
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Matching donors are shown while a request is open.
          </p>
          <Link
            href="/requests"
            className="mt-5 inline-block rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Back to the board
          </Link>
        </section>
      )}

      <p className="text-center text-sm text-stone-500">
        <Link href="/requests" className="font-semibold text-blood-700 hover:underline">
          Back to the blood request board
        </Link>
      </p>
    </div>
  );
}

export default function RequestPage() {
  return (
    <Suspense fallback={<p className="text-sm text-stone-500">Loading request…</p>}>
      <RequestDetailInner />
    </Suspense>
  );
}
