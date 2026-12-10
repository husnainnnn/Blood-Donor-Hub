// Shared blood-request card (used on the request board).

import Link from "next/link";
import { formatDate } from "@/lib/donors";
import { useDonors } from "@/lib/store";
import { findMatches, isSos } from "@/lib/matching";
import {
  REQUEST_STATUS_LABELS,
  URGENCY_LABELS,
  type BloodRequest,
  type RequestStatus,
} from "@/lib/requests";

const URGENCY_BADGE: Record<BloodRequest["urgency"], string> = {
  critical:
    "bg-blood-600 text-white",
  urgent: "bg-blood-100 text-blood-700",
  normal: "bg-stone-100 text-stone-600",
};

const STATUS_BADGE: Record<RequestStatus, string> = {
  open: "bg-blood-50 text-blood-700",
  fulfilled: "bg-green-50 text-green-700",
  cancelled: "bg-stone-100 text-stone-500",
};

export default function RequestCard({
  request,
  index,
  onStatusChange,
}: {
  request: BloodRequest;
  index: number;
  onStatusChange?: (id: string, status: RequestStatus) => void;
}) {
  const isLocal = !request.seed;
  const sos = isSos(request);
  const { donors, ready } = useDonors();
  const matches = request.status === "open" ? findMatches(request, donors) : null;
  return (
    <li
      className={`animate-fade-up rounded-2xl border bg-white p-4 shadow-sm ${
        sos ? "border-blood-500 ring-2 ring-blood-100" : "border-stone-200"
      }`}
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-stone-900">{request.patientName}</p>
          <p className="text-sm text-stone-500">{request.hospital}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-blood-600 px-2.5 py-1 text-sm font-bold text-white">
          {request.bloodGroup}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {sos && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blood-600 px-2.5 py-1 text-xs font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse-dot" />
            SOS — needed now
          </span>
        )}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${URGENCY_BADGE[request.urgency]}`}
        >
          {request.urgency === "critical" && !sos && (
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse-dot" />
          )}
          {URGENCY_LABELS[request.urgency]}
        </span>
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[request.status]}`}
        >
          {REQUEST_STATUS_LABELS[request.status]}
        </span>
        <span className="text-xs font-medium text-stone-500">
          {request.unitsNeeded} {request.unitsNeeded === 1 ? "unit" : "units"} needed
        </span>
      </div>

      {request.notes && (
        <p className="mt-3 text-sm text-stone-600">{request.notes}</p>
      )}

      {matches && (
        <div className="mt-3 rounded-xl border border-blood-100 bg-blood-50 px-3.5 py-3">
          {ready && matches.eligible.length > 0 ? (
            <>
              <p className="text-xs font-bold text-blood-700">
                {matches.eligible.length} matching{" "}
                {matches.eligible.length === 1 ? "donor" : "donors"} available
                now
                {matches.notYetEligible.length > 0 &&
                  ` · ${matches.notYetEligible.length} more eligible soon`}
              </p>
              <ul className="mt-2 space-y-1.5">
                {matches.eligible.slice(0, 3).map((donor) => (
                  <li key={donor.id} className="flex items-center justify-between gap-2 text-sm">
                    <Link
                      href={`/donor?id=${encodeURIComponent(donor.id)}`}
                      className="font-medium text-stone-800 hover:text-blood-700 hover:underline"
                    >
                      {donor.name}
                    </Link>
                    <span className="shrink-0 text-xs text-stone-500">
                      {donor.bloodGroup} · {donor.city}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : ready ? (
            <p className="text-xs font-medium text-stone-600">
              No matching donors available right now
              {matches.notYetEligible.length > 0 &&
                ` — ${matches.notYetEligible.length} compatible ${matches.notYetEligible.length === 1 ? "donor is" : "donors are"} eligible soon`}
              .{" "}
              <Link href="/register" className="font-semibold text-blood-700 hover:underline">
                Register as a donor
              </Link>{" "}
              to help.
            </p>
          ) : (
            <p className="text-xs font-medium text-stone-600">
              Finding matching donors…
            </p>
          )}
          <Link
            href={`/request?id=${encodeURIComponent(request.id)}`}
            className="mt-2 inline-block text-xs font-semibold text-blood-700 hover:underline"
          >
            See all matching donors →
          </Link>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-500">
        <span>
          Contact: {request.contactName} · {request.contactPhone}
        </span>
        <span className="shrink-0">{formatDate(request.postedAt)}</span>
      </div>

      {isLocal && onStatusChange && request.status === "open" && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onStatusChange(request.id, "fulfilled")}
            className="rounded-full bg-blood-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blood-700"
          >
            Mark fulfilled
          </button>
          <button
            type="button"
            onClick={() => onStatusChange(request.id, "cancelled")}
            className="rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            Cancel request
          </button>
        </div>
      )}
      {isLocal && onStatusChange && request.status !== "open" && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => onStatusChange(request.id, "open")}
            className="rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            Reopen request
          </button>
        </div>
      )}
    </li>
  );
}
