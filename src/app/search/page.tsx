// Donor search + filters: blood group, city, campus, name, "available now".
// Deep-linkable: /search?group=O+ pre-selects a blood group (home page chips link here).

"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useDonors } from "@/lib/store";
import {
  BLOOD_GROUPS,
  CAMPUSES,
  CITIES,
  isEligible,
  type BloodGroup,
} from "@/lib/donors";
import DonorCard from "@/components/DonorCard";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

function isBloodGroup(value: string | null): value is BloodGroup {
  return !!value && (BLOOD_GROUPS as readonly string[]).includes(value);
}

function SearchPageInner() {
  const searchParams = useSearchParams();
  const { donors, ready } = useDonors();

  const [group, setGroup] = useState<BloodGroup | "All">(() => {
    const g = searchParams.get("group");
    return isBloodGroup(g) ? g : "All";
  });
  const [city, setCity] = useState("All");
  const [campus, setCampus] = useState("All");
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtersActive =
    group !== "All" ||
    city !== "All" ||
    campus !== "All" ||
    query.trim() !== "" ||
    availableOnly;

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return donors.filter((d) => {
      if (group !== "All" && d.bloodGroup !== group) return false;
      if (city !== "All" && d.city !== city) return false;
      if (campus !== "All" && d.campus !== campus) return false;
      if (availableOnly && !isEligible(d.lastDonation)) return false;
      if (needle && !d.name.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [donors, group, city, campus, query, availableOnly]);

  function clearFilters() {
    setGroup("All");
    setCity("All");
    setCampus("All");
    setQuery("");
    setAvailableOnly(false);
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Find a donor</h1>
        <p className="mt-1 text-sm text-stone-500">
          Search by blood group, city or campus — and show only donors who can
          donate right now.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-700">
            Blood group
          </label>
          <div className="flex flex-wrap gap-2">
            {(["All", ...BLOOD_GROUPS] as const).map((g) => {
              const active = group === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroup(g)}
                  aria-pressed={active}
                  className={
                    active
                      ? "rounded-full bg-blood-600 px-4 py-2 text-sm font-bold text-white shadow-sm"
                      : "rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:border-blood-300 hover:text-blood-700"
                  }
                >
                  {g === "All" ? "Any group" : g}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="search-name"
              className="mb-1.5 block text-sm font-semibold text-stone-700"
            >
              Donor name
            </label>
            <input
              id="search-name"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name…"
              className={inputClass}
              autoComplete="off"
            />
          </div>
          <div>
            <label
              htmlFor="search-city"
              className="mb-1.5 block text-sm font-semibold text-stone-700"
            >
              City
            </label>
            <select
              id="search-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputClass}
            >
              <option value="All">All cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="search-campus"
              className="mb-1.5 block text-sm font-semibold text-stone-700"
            >
              Campus / organisation
            </label>
            <select
              id="search-campus"
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              className={inputClass}
            >
              <option value="All">All campuses</option>
              {CAMPUSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <button
            type="button"
            role="switch"
            aria-checked={availableOnly}
            onClick={() => setAvailableOnly((v) => !v)}
            className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-stone-700"
          >
            <span
              className={`flex h-6 w-11 items-center rounded-full px-0.5 transition-colors ${
                availableOnly ? "bg-blood-600" : "bg-stone-300"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  availableOnly ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </span>
            Available now only
            <span className="font-normal text-stone-400">
              (3-month rule applied)
            </span>
          </button>
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="animate-fade-in rounded-full border border-stone-300 px-4 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              Clear all filters
            </button>
          )}
        </div>
      </section>

      {/* Results */}
      <section>
        <p className="text-sm font-medium text-stone-600" aria-live="polite">
          {!ready
            ? "Loading donors…"
            : results.length === 0
              ? "No donors match these filters."
              : `${results.length} ${results.length === 1 ? "donor" : "donors"} found${
                  group !== "All" ? ` · ${group}` : ""
                }${city !== "All" ? ` · ${city}` : ""}${availableOnly ? " · available now" : ""}`}
        </p>

        {ready && results.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-stone-300 p-8 text-center">
            <p className="font-semibold text-stone-800">
              No donors match these filters
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try a different blood group, city or campus — or clear the
              filters to see everyone.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blood-700"
              >
                Clear all filters
              </button>
              <Link
                href="/register"
                className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Register as a donor
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((donor, i) => (
              <DonorCard key={donor.id} donor={donor} index={i} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="text-sm text-stone-500">Loading search…</p>}>
      <SearchPageInner />
    </Suspense>
  );
}
