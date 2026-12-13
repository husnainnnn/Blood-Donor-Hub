// Guide page: interactive compatibility chart, hospital & blood bank
// directory, and the top donors leaderboard.

"use client";

import { useDonors } from "@/lib/store";
import CompatibilityChart from "@/components/CompatibilityChart";
import HospitalDirectory from "@/components/HospitalDirectory";
import Leaderboard from "@/components/Leaderboard";

const SECTIONS = [
  { href: "#compatibility", label: "Compatibility chart" },
  { href: "#hospitals", label: "Hospitals & blood banks" },
  { href: "#leaderboard", label: "Top donors" },
];

export default function GuidePage() {
  const { donors, ready } = useDonors();

  return (
    <div className="animate-fade-up space-y-12">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          Compatibility, hospitals &amp; top donors
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-500">
          Who can donate to whom, where to go for blood near you, and the
          donors who keep showing up — all in one place.
        </p>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="On this page">
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="rounded-full border border-blood-200 bg-blood-50 px-4 py-2 text-sm font-semibold text-blood-700 hover:bg-blood-100"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </div>

      <section id="compatibility" className="animate-fade-up stagger-1 scroll-mt-6">
        <h2 className="text-lg font-bold text-stone-900">Compatibility chart</h2>
        <p className="mb-4 mt-1 max-w-2xl text-sm text-stone-500">
          Not every group can give to every patient. O- donors can give to
          everyone, and AB+ patients can receive from everyone — check your
          group below.
        </p>
        <CompatibilityChart donors={donors} />
      </section>

      <section id="hospitals" className="animate-fade-up stagger-2 scroll-mt-6">
        <h2 className="text-lg font-bold text-stone-900">
          Hospitals &amp; blood banks
        </h2>
        <p className="mb-4 mt-1 max-w-2xl text-sm text-stone-500">
          The places our requests and camps work with. Search by name or
          service, or narrow it down by city.
        </p>
        <HospitalDirectory />
      </section>

      <section id="leaderboard" className="animate-fade-up stagger-3 scroll-mt-6">
        <h2 className="text-lg font-bold text-stone-900">Top donors</h2>
        <p className="mb-4 mt-1 max-w-2xl text-sm text-stone-500">
          Every donation can help up to three patients. These donors have
          given the most — thank you.
        </p>
        {!ready ? (
          <p className="text-sm text-stone-500">Loading donors…</p>
        ) : (
          <Leaderboard donors={donors} />
        )}
      </section>
    </div>
  );
}
