// Hospital & blood bank directory with search and city/type filters.
// Contact numbers are demo placeholders — the page says so plainly.

"use client";

import { useMemo, useState } from "react";
import {
  FACILITIES,
  FACILITY_TYPE_LABELS,
  facilityCities,
  filterFacilities,
  type FacilityType,
} from "@/lib/hospitals";

const inputClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-blood-600 focus:ring-2 focus:ring-blood-100";

type TypeFilter = FacilityType | "all";

export default function HospitalDirectory() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("All");
  const [type, setType] = useState<TypeFilter>("all");

  const cities = facilityCities();
  const visible = useMemo(
    () => filterFacilities(FACILITIES, { query, city, type }),
    [query, city, type],
  );
  const hasFilters = query.trim() !== "" || city !== "All" || type !== "all";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="facility-search" className="sr-only">
            Search hospitals and blood banks
          </label>
          <input
            id="facility-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, area or service…"
            className={inputClass}
          />
        </div>
        <div className="sm:w-48">
          <label htmlFor="facility-city" className="sr-only">
            City
          </label>
          <select
            id="facility-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputClass}
          >
            <option value="All">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="inline-flex rounded-full border border-stone-300 bg-white p-1">
          {(
            [
              { value: "all", label: "All" },
              { value: "hospital", label: "Hospitals" },
              { value: "blood-bank", label: "Blood banks" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setType(option.value)}
              className={
                type === option.value
                  ? "rounded-full bg-blood-600 px-3.5 py-1.5 text-sm font-semibold text-white"
                  : "rounded-full px-3.5 py-1.5 text-sm font-semibold text-stone-600 hover:text-stone-900"
              }
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-stone-500">
        {visible.length} {visible.length === 1 ? "place" : "places"} found
        {city !== "All" && ` in ${city}`}
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCity("All");
              setType("all");
            }}
            className="ml-2 font-semibold text-blood-700 hover:underline"
          >
            Clear filters
          </button>
        )}
      </p>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
          No hospital or blood bank matches those filters yet.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {visible.map((facility, i) => (
            <li
              key={facility.id}
              className="animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              style={{ animationDelay: `${Math.min(i, 5) * 60}ms` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-stone-900">{facility.name}</p>
                  <p className="text-sm text-stone-500">
                    {facility.area} · {facility.city}
                  </p>
                </div>
                <span
                  className={
                    facility.type === "hospital"
                      ? "shrink-0 rounded-full bg-blood-50 px-2.5 py-1 text-xs font-semibold text-blood-700"
                      : "shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600"
                  }
                >
                  {FACILITY_TYPE_LABELS[facility.type]}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {facility.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-full border border-stone-200 px-2 py-0.5 text-xs font-medium text-stone-600"
                  >
                    {service}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm text-stone-600">{facility.note}</p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-sm">
                <span className="font-medium text-stone-700">{facility.hours}</span>
                <span className="text-stone-500">
                  {facility.contactLabel}:{" "}
                  <span className="font-semibold text-stone-700">
                    {facility.demoPhone}
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-stone-500">
        Demo directory — contact numbers are placeholders, not real hospital
        numbers. In an emergency, go to the nearest hospital or call your
        local emergency number first.
      </p>
    </div>
  );
}
