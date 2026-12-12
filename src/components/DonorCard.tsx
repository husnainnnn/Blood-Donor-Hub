// Shared donor card (used on home and search pages).

import Link from "next/link";
import {
  daysUntilEligible,
  formatDate,
  isEligible,
  nextEligibleDate,
  type Donor,
} from "@/lib/donors";
import { currentBadge, donationCount } from "@/lib/donations";
import WhatsAppButton from "@/components/WhatsAppButton";

export function EligibilityBadge({ donor }: { donor: Donor }) {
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

export default function DonorCard({ donor, index }: { donor: Donor; index: number }) {
  return (
    <li
      className="animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/donor?id=${encodeURIComponent(donor.id)}`}
            className="font-semibold text-stone-900 hover:text-blood-700 hover:underline"
          >
            {donor.name}
          </Link>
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
      {donationCount(donor) > 0 && (
        <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
          <span className="font-semibold text-stone-700">
            {donationCount(donor)}{" "}
            {donationCount(donor) === 1 ? "donation" : "donations"}
          </span>
          {currentBadge(donor) && (
            <span className="rounded-full bg-blood-50 px-2 py-0.5 font-semibold text-blood-700">
              {currentBadge(donor)!.name}
            </span>
          )}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
        <Link
          href={`/donor?id=${encodeURIComponent(donor.id)}`}
          className="text-sm font-semibold text-blood-700 hover:text-blood-800"
        >
          View profile →
        </Link>
        <WhatsAppButton donor={donor} />
      </div>
    </li>
  );
}
