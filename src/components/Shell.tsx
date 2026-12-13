"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CampProvider, DonorProvider, RequestProvider } from "@/lib/store";
import { normalizePathname } from "@/lib/paths";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Find donors" },
  { href: "/requests", label: "Blood requests" },
  { href: "/camps", label: "Camps" },
  { href: "/guide", label: "Guide" },
  { href: "/register", label: "Register as donor" },
];

function Nav() {
  const pathname = normalizePathname(usePathname());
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
        <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  active
                    ? "rounded-full bg-blood-50 px-3 py-1.5 text-blood-700"
                    : "rounded-full px-3 py-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }
              >
                {link.label}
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
      <RequestProvider>
        <CampProvider>
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-stone-200 py-4">
          <p className="mx-auto max-w-6xl px-4 text-xs text-stone-400">
            Blood Donor Hub — built for students and the Blood Donation Society.
            Demo data only; your donors stay in your browser.
          </p>
        </footer>
        </CampProvider>
      </RequestProvider>
    </DonorProvider>
  );
}
