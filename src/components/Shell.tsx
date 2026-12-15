"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  CampProvider,
  DonorProvider,
  ReminderProvider,
  RequestProvider,
  useDonors,
  useReminders,
} from "@/lib/store";
import { actionableReminders, buildReminders } from "@/lib/reminders";
import EligibilityNotifier from "@/components/EligibilityNotifier";
import { normalizePathname } from "@/lib/paths";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Find donors" },
  { href: "/requests", label: "Blood requests" },
  { href: "/camps", label: "Camps" },
  { href: "/reminders", label: "Reminders" },
  { href: "/guide", label: "Guide" },
  { href: "/register", label: "Register" },
];

function Nav() {
  const pathname = normalizePathname(usePathname());
  const { donors, ready: donorsReady } = useDonors();
  const { leadDays, dismissed, ready: settingsReady } = useReminders();
  // Badge counts only donors registered on this device whose reminder is
  // due and not dismissed — demo donors never nag.
  const dueCount =
    donorsReady && settingsReady
      ? actionableReminders(
          buildReminders(
            donors.filter((d) => !d.seed),
            leadDays,
          ),
        ).filter((r) => !dismissed.includes(r.key)).length
      : 0;

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blood-600 text-white">
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <path d="M12 2.5c3.5 4.6 7 8.6 7 12.3a7 7 0 1 1-14 0C5 11.1 8.5 7.1 12 2.5Z" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-stone-900">
            Blood Donor <span className="text-blood-600">Hub</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-sm font-medium">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            const showBadge = link.href === "/reminders" && dueCount > 0;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                aria-label={
                  showBadge
                    ? `Reminders, ${dueCount} due`
                    : undefined
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${
                  active
                    ? "bg-blood-50 text-blood-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {link.label}
                {showBadge && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blood-600 px-1 text-[11px] font-bold text-white">
                    {dueCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <DonorProvider>
      <ReminderProvider>
        <RequestProvider>
          <CampProvider>
            <EligibilityNotifier />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-blood-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              Skip to content
            </a>
            <Nav />
            <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
            <footer className="border-t border-stone-200 py-5">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4">
                <p className="text-xs text-stone-400">
                  Blood Donor Hub — built for students and the Blood Donation
                  Society. Demo data only; your donors stay in your browser.
                </p>
                <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-stone-500">
                  <Link href="/search" className="hover:text-blood-700">Find donors</Link>
                  <Link href="/requests" className="hover:text-blood-700">Blood requests</Link>
                  <Link href="/camps" className="hover:text-blood-700">Camps</Link>
                  <Link href="/reminders" className="hover:text-blood-700">Reminders</Link>
                  <Link href="/guide" className="hover:text-blood-700">Guide</Link>
                </nav>
              </div>
            </footer>
          </CampProvider>
        </RequestProvider>
      </ReminderProvider>
    </DonorProvider>
  );
}
