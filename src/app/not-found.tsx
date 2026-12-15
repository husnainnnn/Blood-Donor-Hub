import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="animate-fade-up mx-auto max-w-xl py-14 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blood-50 text-blood-600">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9" aria-hidden="true">
          <path d="M12 2.5c3.5 4.6 7 8.6 7 12.3a7 7 0 1 1-14 0C5 11.1 8.5 7.1 12 2.5Z" />
        </svg>
      </span>
      <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-blood-600">
        404
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900">
        This page is not in the hub
      </h1>
      <p className="mx-auto mt-3 max-w-md text-stone-500">
        The link may be old, or the page may have moved. Everything that
        matters is one tap away:
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-blood-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blood-700"
        >
          Back to home
        </Link>
        <Link
          href="/search"
          className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:border-blood-300 hover:text-blood-700"
        >
          Find donors
        </Link>
        <Link
          href="/requests"
          className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:border-blood-300 hover:text-blood-700"
        >
          Blood requests
        </Link>
      </div>
    </div>
  );
}
