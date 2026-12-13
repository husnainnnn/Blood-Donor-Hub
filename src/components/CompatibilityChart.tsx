// Interactive red-cell compatibility chart: pick a group, see who it
// can receive from / give to, how many registered donors match, and
// the full 8x8 matrix with the selection highlighted.

"use client";

import { useState } from "react";
import Link from "next/link";
import { BLOOD_GROUPS, isEligible, type BloodGroup, type Donor } from "@/lib/donors";
import {
  DONOR_GROUPS_FOR,
  canDonateTo,
  recipientGroupsFor,
  universalLabel,
} from "@/lib/matching";

type Mode = "need" | "donate";

export default function CompatibilityChart({ donors }: { donors: Donor[] }) {
  const [mode, setMode] = useState<Mode>("need");
  const [group, setGroup] = useState<BloodGroup>("O-");

  const matches =
    mode === "need" ? DONOR_GROUPS_FOR[group] : recipientGroupsFor(group);
  const label = universalLabel(group);

  const availableIn = (g: BloodGroup) =>
    donors.filter((d) => d.bloodGroup === g && isEligible(d.lastDonation)).length;
  const totalAvailable = matches.reduce((sum, g) => sum + availableIn(g), 0);

  return (
    <div className="space-y-5">
      {/* Mode toggle */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full border border-stone-300 bg-white p-1">
          {(
            [
              { value: "need", label: "I need blood" },
              { value: "donate", label: "I can donate" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setMode(option.value)}
              className={
                mode === option.value
                  ? "rounded-full bg-blood-600 px-4 py-1.5 text-sm font-semibold text-white"
                  : "rounded-full px-4 py-1.5 text-sm font-semibold text-stone-600 hover:text-stone-900"
              }
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-stone-500">
          {mode === "need"
            ? "Pick the patient's blood group."
            : "Pick your own blood group."}
        </p>
      </div>

      {/* Group picker */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Blood group">
        {BLOOD_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            aria-pressed={group === g}
            className={
              group === g
                ? "rounded-full bg-blood-600 px-4 py-2 text-sm font-bold text-white shadow-sm"
                : "rounded-full border border-blood-200 bg-blood-50 px-4 py-2 text-sm font-bold text-blood-700 hover:bg-blood-100"
            }
          >
            {g}
          </button>
        ))}
      </div>

      {/* Result */}
      <div key={`${mode}-${group}`} className="animate-pop-in rounded-3xl border border-blood-200 bg-blood-50 px-6 py-5">
        <p className="text-base font-bold text-stone-900">
          {mode === "need" ? (
            <>
              A patient with <span className="text-blood-700">{group}</span> can
              receive from {matches.length}{" "}
              {matches.length === 1 ? "group" : "groups"}
            </>
          ) : (
            <>
              A donor with <span className="text-blood-700">{group}</span> can
              give to {matches.length}{" "}
              {matches.length === 1 ? "group" : "groups"}
            </>
          )}
          {label && (
            <span className="ml-2 rounded-full bg-blood-600 px-2.5 py-0.5 align-middle text-xs font-bold text-white">
              {label}
            </span>
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {matches.map((g) => (
            <Link
              key={g}
              href={`/search?group=${encodeURIComponent(g)}`}
              className="rounded-full border border-blood-200 bg-white px-3.5 py-1.5 text-sm font-bold text-blood-700 hover:bg-blood-100"
              title={`Search ${g} donors`}
            >
              {g}
              <span className="ml-1.5 font-medium text-stone-400">
                {availableIn(g)} available
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-3 text-sm text-stone-600">
          {mode === "need"
            ? totalAvailable > 0
              ? `${totalAvailable} compatible ${totalAvailable === 1 ? "donor is" : "donors are"} available on the hub right now — tap a group to find them.`
              : "No compatible donor is available on the hub right now — post a blood request so donors can respond."
            : "Tap a group to see the donors registered under it."}
        </p>
        {mode === "need" && totalAvailable === 0 && (
          <Link
            href="/requests"
            className="mt-3 inline-block rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
          >
            Post a blood request
          </Link>
        )}
      </div>

      {/* Full matrix */}
      <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[560px] border-collapse text-center text-sm">
          <caption className="px-4 pt-4 text-left text-sm font-semibold text-stone-900">
            Who can donate to whom
            <span className="block text-xs font-normal text-stone-500">
              Rows are donors, columns are patients. A tick means the donor
              group can give red cells to that patient group.
            </span>
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-3 py-3 text-left text-xs font-semibold text-stone-500">
                Donor ↓ · Patient →
              </th>
              {BLOOD_GROUPS.map((g) => (
                <th
                  key={g}
                  scope="col"
                  className={`px-2 py-3 font-bold ${
                    mode === "need" && g === group
                      ? "bg-blood-600 text-white"
                      : "text-blood-700"
                  }`}
                >
                  {g}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BLOOD_GROUPS.map((donorGroup) => (
              <tr
                key={donorGroup}
                className={
                  mode === "donate" && donorGroup === group
                    ? "bg-blood-50"
                    : "border-t border-stone-100"
                }
              >
                <th
                  scope="row"
                  className={`px-3 py-2.5 text-left font-bold ${
                    mode === "donate" && donorGroup === group
                      ? "bg-blood-600 text-white"
                      : "text-blood-700"
                  }`}
                >
                  {donorGroup}
                </th>
                {BLOOD_GROUPS.map((recipientGroup) => {
                  const ok = canDonateTo(donorGroup, recipientGroup);
                  const highlighted =
                    (mode === "need" && recipientGroup === group) ||
                    (mode === "donate" && donorGroup === group);
                  return (
                    <td
                      key={recipientGroup}
                      className={`px-2 py-2.5 ${
                        highlighted && ok
                          ? "bg-blood-100 font-bold text-blood-800"
                          : ok
                            ? "font-semibold text-blood-600"
                            : "text-stone-300"
                      }`}
                      aria-label={
                        ok
                          ? `${donorGroup} can donate to ${recipientGroup}`
                          : `${donorGroup} cannot donate to ${recipientGroup}`
                      }
                    >
                      {ok ? "✓" : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-stone-500">
        This chart is for red blood cells — plasma rules run the other way.
        The hospital always confirms with a cross-match test before any
        transfusion, so treat this as a guide for finding donors, not a
        medical decision.
      </p>
    </div>
  );
}
