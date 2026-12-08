// Blood Donor Hub — blood requests: a patient or their family posts a
// request for blood; donors browse the board and respond.
// Demo seed requests are fictional, with clearly fake contact numbers.

import type { BloodGroup } from "./donors";

export const URGENCIES = ["critical", "urgent", "normal"] as const;
export type Urgency = (typeof URGENCIES)[number];

export const URGENCY_LABELS: Record<Urgency, string> = {
  critical: "Critical",
  urgent: "Urgent",
  normal: "Normal",
};

export const REQUEST_STATUSES = ["open", "fulfilled", "cancelled"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  open: "Open",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

export interface BloodRequest {
  id: string;
  patientName: string;
  hospital: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  urgency: Urgency;
  status: RequestStatus;
  contactName: string;
  contactPhone: string;
  notes: string;
  postedAt: string; // ISO date
  seed?: boolean;
}

export const HOSPITALS = [
  "Allied Hospital, Faisalabad",
  "DHQ Hospital, Faisalabad",
  "Civil Hospital, Faisalabad",
  "Shaukat Khanum Hospital, Lahore",
  "Services Hospital, Lahore",
  "Aga Khan University Hospital, Karachi",
  "Other",
];

export const MAX_UNITS = 10;

const URGENCY_ORDER: Record<Urgency, number> = {
  critical: 0,
  urgent: 1,
  normal: 2,
};

/** Open requests first, most urgent first, newest first. */
export function sortRequests(requests: BloodRequest[]): BloodRequest[] {
  return [...requests].sort((a, b) => {
    const aOpen = a.status === "open" ? 0 : 1;
    const bOpen = b.status === "open" ? 0 : 1;
    if (aOpen !== bOpen) return aOpen - bOpen;
    if (URGENCY_ORDER[a.urgency] !== URGENCY_ORDER[b.urgency]) {
      return URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency];
    }
    return b.postedAt.localeCompare(a.postedAt);
  });
}

/** Fictional demo requests so the board never looks empty. Never real people. */
export const SEED_REQUESTS: BloodRequest[] = [
  {
    id: "req-seed-1",
    patientName: "Hassan Ali",
    hospital: "Allied Hospital, Faisalabad",
    bloodGroup: "O-",
    unitsNeeded: 2,
    urgency: "critical",
    status: "open",
    contactName: "Bilal Ali (brother)",
    contactPhone: "0300-0000011",
    notes: "Surgery scheduled tomorrow morning — O- urgently needed.",
    postedAt: "2026-12-07",
    seed: true,
  },
  {
    id: "req-seed-2",
    patientName: "Amina Bibi",
    hospital: "DHQ Hospital, Faisalabad",
    bloodGroup: "B+",
    unitsNeeded: 3,
    urgency: "urgent",
    status: "open",
    contactName: "Usman Tariq (son)",
    contactPhone: "0300-0000012",
    notes: "Thalassemia patient, regular transfusion.",
    postedAt: "2026-12-06",
    seed: true,
  },
  {
    id: "req-seed-3",
    patientName: "Zainab Noor",
    hospital: "Civil Hospital, Faisalabad",
    bloodGroup: "A+",
    unitsNeeded: 1,
    urgency: "normal",
    status: "fulfilled",
    contactName: "Ahmed Noor (husband)",
    contactPhone: "0300-0000013",
    notes: "Needed for delivery — a donor was found through the hub.",
    postedAt: "2026-12-05",
    seed: true,
  },
];
