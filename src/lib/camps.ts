// Blood Donor Hub — donation camps: societies and campuses run camps,
// donors RSVP so organisers know how many people to expect.
// Demo seed camps are fictional, with clearly fake contact numbers.

export interface BloodCamp {
  id: string;
  title: string;
  organiser: string;
  venue: string;
  city: string;
  date: string; // ISO date
  startTime: string; // "10:00"
  endTime: string; // "16:00"
  description: string;
  targetUnits: number;
  /** People who RSVP'd before this device (seed baseline). */
  rsvpBaseline: number;
  contactName: string;
  contactPhone: string;
  seed?: boolean;
}

export interface CampRsvp {
  campId: string;
  name: string;
  bloodGroup: string;
  rsvpAt: string; // ISO date
}

function todayIso(on: Date = new Date()): string {
  return `${on.getFullYear()}-${String(on.getMonth() + 1).padStart(2, "0")}-${String(
    on.getDate(),
  ).padStart(2, "0")}`;
}

/** A camp is upcoming until its day is over. */
export function isUpcomingCamp(camp: BloodCamp, on: Date = new Date()): boolean {
  return camp.date >= todayIso(on);
}

/** Whole days until the camp (0 = today, negative = already held). */
export function daysUntilCamp(camp: BloodCamp, on: Date = new Date()): number {
  const campDay = new Date(camp.date + "T00:00:00");
  const today = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  return Math.round((campDay.getTime() - today.getTime()) / 86400000);
}

/** "in 7 days" / "tomorrow" / "today" / "held 3 days ago". */
export function campWhenLabel(camp: BloodCamp, on: Date = new Date()): string {
  const days = daysUntilCamp(camp, on);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  if (days === -1) return "Held yesterday";
  return `Held ${-days} days ago`;
}

/** Upcoming camps first (soonest first), then past camps (newest first). */
export function sortCamps(camps: BloodCamp[], on: Date = new Date()): BloodCamp[] {
  return [...camps].sort((a, b) => {
    const aUp = isUpcomingCamp(a, on);
    const bUp = isUpcomingCamp(b, on);
    if (aUp !== bUp) return aUp ? -1 : 1;
    return aUp ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
  });
}

/** "10:00 AM – 4:00 PM" from 24-hour "10:00" / "16:00". */
export function formatCampTime(startTime: string, endTime: string): string {
  const fmt = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return t;
    const suffix = h >= 12 ? "PM" : "AM";
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
  };
  return `${fmt(startTime)} – ${fmt(endTime)}`;
}

/** Fictional demo camps so the page never looks empty. Never real events. */
export const SEED_CAMPS: BloodCamp[] = [
  {
    id: "camp-seed-1",
    title: "Winter Blood Donation Camp",
    organiser: "Blood Donation Society",
    venue: "Main Auditorium, FAST-NUCES CFD",
    city: "Faisalabad",
    date: "2026-12-19",
    startTime: "10:00",
    endTime: "16:00",
    description:
      "Our flagship winter camp. Walk-ins welcome — bring your student card, eat a good breakfast, and we will handle the rest. Refreshments and certificates for every donor.",
    targetUnits: 100,
    rsvpBaseline: 42,
    contactName: "Society desk (demo)",
    contactPhone: "0300-0000021",
    seed: true,
  },
  {
    id: "camp-seed-2",
    title: "Thalassemia Support Drive",
    organiser: "Blood Donation Society with City Blood Bank",
    venue: "City Blood Bank, Faisalabad",
    city: "Faisalabad",
    date: "2026-12-26",
    startTime: "09:00",
    endTime: "14:00",
    description:
      "A focused drive for thalassemia patients who need regular transfusions. O-negative and B-positive donors are especially needed, but every group helps.",
    targetUnits: 60,
    rsvpBaseline: 18,
    contactName: "Drive coordinator (demo)",
    contactPhone: "0300-0000022",
    seed: true,
  },
  {
    id: "camp-seed-3",
    title: "New Year Campus Camp",
    organiser: "GC University Blood Society",
    venue: "GC University Faisalabad, main ground",
    city: "Faisalabad",
    date: "2027-01-09",
    startTime: "10:00",
    endTime: "15:00",
    description:
      "Start the year by saving a life. First-time donors get a buddy from the society to walk them through the whole process.",
    targetUnits: 80,
    rsvpBaseline: 9,
    contactName: "Camp lead (demo)",
    contactPhone: "0300-0000023",
    seed: true,
  },
  {
    id: "camp-seed-4",
    title: "Autumn Donation Day",
    organiser: "Blood Donation Society",
    venue: "Main Auditorium, FAST-NUCES CFD",
    city: "Faisalabad",
    date: "2026-12-05",
    startTime: "10:00",
    endTime: "16:00",
    description:
      "Our autumn camp collected 73 units for Allied Hospital. Thank you to every donor who showed up.",
    targetUnits: 80,
    rsvpBaseline: 73,
    contactName: "Society desk (demo)",
    contactPhone: "0300-0000021",
    seed: true,
  },
];
