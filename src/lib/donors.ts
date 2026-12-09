// Blood Donor Hub — donor data, demo seed donors and eligibility rules.
// All seed donors are fictional, with clearly fake phone numbers.
// Real user data lives only in the browser (localStorage demo mode).

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  city: string;
  campus: string;
  phone: string;
  lastDonation: string | null; // ISO date, null = never donated
  registeredAt: string; // ISO date
  seed?: boolean;
}

export const MIN_DONATION_GAP_DAYS = 90; // 3-month rule

export function addDays(iso: string, days: number): Date {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d;
}

export function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d + "T00:00:00") : d;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Next date a donor may donate again, or null if they never donated. */
export function nextEligibleDate(lastDonation: string | null): Date | null {
  if (!lastDonation) return null;
  return addDays(lastDonation, MIN_DONATION_GAP_DAYS);
}

export function isEligible(lastDonation: string | null, on: Date = new Date()): boolean {
  const next = nextEligibleDate(lastDonation);
  if (!next) return true;
  const today = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  return today >= next;
}

export function daysUntilEligible(lastDonation: string | null, on: Date = new Date()): number {
  const next = nextEligibleDate(lastDonation);
  if (!next) return 0;
  const today = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  return Math.max(0, Math.ceil((next.getTime() - today.getTime()) / 86400000));
}

/** Whole days since the last donation, or null if never donated. */
export function daysSinceDonation(
  lastDonation: string | null,
  on: Date = new Date(),
): number | null {
  if (!lastDonation) return null;
  const donated = new Date(lastDonation + "T00:00:00");
  const today = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  return Math.max(0, Math.floor((today.getTime() - donated.getTime()) / 86400000));
}

export const CITIES = [
  "Faisalabad",
  "Chiniot",
  "Lahore",
  "Islamabad",
  "Karachi",
  "Rawalpindi",
  "Multan",
  "Other",
];

export const CAMPUSES = [
  "FAST-NUCES CFD",
  "FAST-NUCES Lahore",
  "FAST-NUCES Islamabad",
  "GC University Faisalabad",
  "University of Agriculture Faisalabad",
  "Punjab University",
  "Other / not a student",
];

/** Fictional demo donors so the hub never looks empty. Never real people. */
export const SEED_DONORS: Donor[] = [
  {
    id: "seed-1",
    name: "Ahmed Raza",
    bloodGroup: "O+",
    city: "Faisalabad",
    campus: "FAST-NUCES CFD",
    phone: "0300-0000001",
    lastDonation: "2025-09-10",
    registeredAt: "2025-09-01",
    seed: true,
  },
  {
    id: "seed-2",
    name: "Fatima Zahra",
    bloodGroup: "A-",
    city: "Faisalabad",
    campus: "GC University Faisalabad",
    phone: "0300-0000002",
    lastDonation: "2025-10-22",
    registeredAt: "2025-09-02",
    seed: true,
  },
  {
    id: "seed-3",
    name: "Bilal Hussain",
    bloodGroup: "B+",
    city: "Chiniot",
    campus: "FAST-NUCES CFD",
    phone: "0300-0000003",
    lastDonation: "2025-08-05",
    registeredAt: "2025-09-03",
    seed: true,
  },
  {
    id: "seed-4",
    name: "Ayesha Khan",
    bloodGroup: "AB+",
    city: "Lahore",
    campus: "Punjab University",
    phone: "0300-0000004",
    lastDonation: null,
    registeredAt: "2025-09-04",
    seed: true,
  },
  {
    id: "seed-5",
    name: "Usman Tariq",
    bloodGroup: "O-",
    city: "Faisalabad",
    campus: "FAST-NUCES CFD",
    phone: "0300-0000005",
    lastDonation: "2025-11-15",
    registeredAt: "2025-09-05",
    seed: true,
  },
  {
    id: "seed-6",
    name: "Maryam Siddiqui",
    bloodGroup: "B-",
    city: "Islamabad",
    campus: "FAST-NUCES Islamabad",
    phone: "0300-0000006",
    lastDonation: "2025-07-20",
    registeredAt: "2025-09-06",
    seed: true,
  },
  {
    // Recently donated on purpose: shows the "not yet eligible" state
    // (3-month rule) on the profile page and in the search filters.
    id: "seed-7",
    name: "Hassan Nawaz",
    bloodGroup: "AB-",
    city: "Faisalabad",
    campus: "FAST-NUCES CFD",
    phone: "0300-0000007",
    lastDonation: "2026-11-25",
    registeredAt: "2026-11-20",
    seed: true,
  },
];
