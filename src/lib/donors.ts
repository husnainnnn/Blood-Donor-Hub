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

export interface DonationRecord {
  id: string;
  date: string; // ISO date
  location?: string;
}

export interface Donor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  city: string;
  campus: string;
  phone: string;
  /** Donor explicitly agreed patients may contact them on WhatsApp. */
  whatsappConsent?: boolean;
  lastDonation: string | null; // ISO date, null = never donated
  donations?: DonationRecord[]; // full donation history, oldest first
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

/** Build a seed donor's history from dates (oldest first, >= 90 days apart). */
function seedHistory(donorId: string, location: string, dates: string[]): DonationRecord[] {
  return dates.map((date, i) => ({ id: `${donorId}-donation-${i + 1}`, date, location }));
}

/** Fictional demo donors so the hub never looks empty. Never real people. */
export const SEED_DONORS: Donor[] = [
  {
    id: "seed-1",
    name: "Ahmed Raza",
    bloodGroup: "O+",
    city: "Faisalabad",
    campus: "FAST-NUCES CFD",
    phone: "0300-0000001",
    whatsappConsent: true,
    lastDonation: "2025-09-10",
    donations: seedHistory("seed-1", "City blood bank, Faisalabad", ["2024-05-12", "2024-09-14", "2025-01-18", "2025-05-20", "2025-09-10"]),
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
    whatsappConsent: false,
    lastDonation: "2025-10-22",
    donations: seedHistory("seed-2", "City blood bank, Faisalabad", ["2025-02-15", "2025-06-20", "2025-10-22"]),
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
    whatsappConsent: true,
    lastDonation: "2025-08-05",
    donations: seedHistory("seed-3", "Blood Donation Society camp, FAST-NUCES CFD", ["2022-08-10", "2022-12-12", "2023-04-15", "2023-08-19", "2023-12-20", "2024-04-22", "2024-08-24", "2024-12-26", "2025-04-28", "2025-08-05"]),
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
    whatsappConsent: false,
    lastDonation: null,
    donations: [],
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
    whatsappConsent: true,
    lastDonation: "2025-11-15",
    donations: seedHistory("seed-5", "Blood Donation Society camp, FAST-NUCES CFD", ["2025-07-10", "2025-11-15"]),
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
    whatsappConsent: true,
    lastDonation: "2025-07-20",
    donations: seedHistory("seed-6", "City blood bank, Islamabad", ["2023-07-22", "2023-11-25", "2024-03-28", "2024-07-30", "2024-12-02", "2025-04-05", "2025-07-20"]),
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
    whatsappConsent: false,
    lastDonation: "2026-11-25",
    donations: seedHistory("seed-7", "Blood Donation Society camp, FAST-NUCES CFD", ["2026-11-25"]),
    registeredAt: "2026-11-20",
    seed: true,
  },
];
