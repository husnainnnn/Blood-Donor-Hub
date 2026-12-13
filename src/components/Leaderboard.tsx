// Top donors leaderboard: ranked by recorded donations, with badge,
// lives-helped estimate and live eligibility for each donor.

import Link from "next/link";
import type { Donor } from "@/lib/donors";
import { currentBadge, rankDonors, type RankedDonor } from "@/lib/donations";
import { EligibilityBadge } from "@/components/DonorCard";

function RankCircle({ rank, large = false }: { rank: number; large?: boolean }) {
  const size = large ? "h-11 w-11 text-lg" : "h-8 w-8 text-sm";
  const colours =
    rank === 1
      ? "bg-blood-600 text-white"
      : rank <= 3
        ? "bg-blood-100 text-blood-800"
        : "bg-stone-100 text-stone-600";
  return (
    <span
      className={`flex ${size} shrink-0 items-center justify-center rounded-full font-bold ${colours}`}
      aria-label={`Rank ${rank}`}
    >
      {rank}
    </span>
  );
}

function TopCard({ entry, index }: { entry: RankedDonor; index: number }) {
  const { donor, rank, donations, livesHelped } = entry;
  const badge = currentBadge(donor);
  return (
    <li
      className={`animate-fade-up rounded-3xl border p-5 text-center shadow-sm ${
        rank === 1
          ? "border-blood-600 bg-blood-600 text-white"
          : "border-stone-200 bg-white"
      }`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex justify-center">
        <RankCircle rank={rank} large />
      </div>
      <Link
        href={`/donor?id=${encodeURIComponent(donor.id)}`}
        className={`mt-3 block font-bold hover:underline ${
          rank === 1 ? "text-white" : "text-stone-900"
        }`}
      >
        {donor.name}
      </Link>
      <p className={`text-sm ${rank === 1 ? "text-blood-100" : "text-stone-500"}`}>
        {donor.bloodGroup} · {donor.city}
      </p>
      <p className="mt-3 text-3xl font-bold">{donations}</p>
      <p className={`text-xs font-medium ${rank === 1 ? "text-blood-100" : "text-stone-500"}`}>
        {donations === 1 ? "donation" : "donations"} · up to {livesHelped} lives
        helped
      </p>
      {badge && (
        <span
          className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
            rank === 1 ? "bg-white text-blood-700" : "bg-blood-50 text-blood-700"
          }`}
        >
          {badge.name}
        </span>
      )}
    </li>
  );
}

export default function Leaderboard({ donors }: { donors: Donor[] }) {
  const ranked = rankDonors(donors);
  if (ranked.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
        No donations recorded yet — the first donor to log one tops the board.
      </p>
    );
  }

  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const topCount = ranked[0].donations;

  return (
    <div className="space-y-4">
      <ol className="grid gap-3 sm:grid-cols-3">
        {top.map((entry, i) => (
          <TopCard key={entry.donor.id} entry={entry} index={i} />
        ))}
      </ol>

      {rest.length > 0 && (
        <ol className="divide-y divide-stone-100 rounded-3xl border border-stone-200 bg-white shadow-sm">
          {rest.map((entry) => {
            const { donor, rank, donations, livesHelped } = entry;
            const badge = currentBadge(donor);
            return (
              <li key={donor.id} className="flex items-center gap-3 px-4 py-3">
                <RankCircle rank={rank} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/donor?id=${encodeURIComponent(donor.id)}`}
                      className="font-semibold text-stone-900 hover:text-blood-700 hover:underline"
                    >
                      {donor.name}
                    </Link>
                    <span className="rounded-md bg-blood-600 px-1.5 py-0.5 text-xs font-bold text-white">
                      {donor.bloodGroup}
                    </span>
                    {badge && (
                      <span className="rounded-full bg-blood-50 px-2 py-0.5 text-xs font-semibold text-blood-700">
                        {badge.name}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-stone-500">
                    {donor.city} · {donor.campus}
                  </p>
                  <div
                    className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-stone-100"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-blood-500"
                      style={{
                        width: `${Math.max(6, Math.round((donations / topCount) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-stone-900">
                    {donations}{" "}
                    <span className="text-xs font-medium text-stone-500">
                      {donations === 1 ? "donation" : "donations"}
                    </span>
                  </p>
                  <p className="text-xs text-stone-500">
                    up to {livesHelped} lives helped
                  </p>
                  <div className="mt-1">
                    <EligibilityBadge donor={donor} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <p className="text-xs text-stone-500">
        Ranked by donations recorded on the hub. Donors who have not donated
        yet are not ranked — register and log your first donation to join the
        board.
      </p>
    </div>
  );
}
