// Blood Donor Hub — hospital & blood bank directory.
// Demo directory only: the places are the ones already used across the
// hub (requests, camps), but every contact number is a clearly fake
// demo number. Never publish a real number here without verifying it
// with the hospital first.

export type FacilityType = "hospital" | "blood-bank";

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  city: string;
  area: string;
  hours: string;
  services: string[];
  contactLabel: string;
  /** Fake demo number — see the note at the top of this file. */
  demoPhone: string;
  note: string;
}

export const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  hospital: "Hospital",
  "blood-bank": "Blood bank",
};

export const FACILITIES: Facility[] = [
  {
    id: "allied-faisalabad",
    name: "Allied Hospital",
    type: "hospital",
    city: "Faisalabad",
    area: "Jail Road",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Surgery"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000031",
    note: "Most of our Faisalabad requests come from here — call the blood bank desk before sending donors.",
  },
  {
    id: "dhq-faisalabad",
    name: "DHQ Hospital",
    type: "hospital",
    city: "Faisalabad",
    area: "Mall Road",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Thalassemia care"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000032",
    note: "Regular transfusions for thalassemia patients — B+ and O- donors are often needed.",
  },
  {
    id: "civil-faisalabad",
    name: "Civil Hospital",
    type: "hospital",
    city: "Faisalabad",
    area: "Civil Lines",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Maternity"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000033",
    note: "Delivery and maternity cases often need blood at short notice.",
  },
  {
    id: "city-blood-bank-faisalabad",
    name: "City Blood Bank",
    type: "blood-bank",
    city: "Faisalabad",
    area: "Susan Road",
    hours: "9 AM – 9 PM, daily",
    services: ["Donation centre", "Component separation", "Camp partner"],
    contactLabel: "Donor desk (demo)",
    demoPhone: "0300-0000034",
    note: "Our camp partner — society camps hand their collected units over here.",
  },
  {
    id: "shaukat-khanum-lahore",
    name: "Shaukat Khanum Hospital",
    type: "hospital",
    city: "Lahore",
    area: "Johar Town",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Oncology"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000035",
    note: "Cancer patients need platelets and blood through long treatments.",
  },
  {
    id: "services-lahore",
    name: "Services Hospital",
    type: "hospital",
    city: "Lahore",
    area: "Jail Road",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Surgery"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000036",
    note: "Busy emergency department — replacement donors are asked for often.",
  },
  {
    id: "aga-khan-karachi",
    name: "Aga Khan University Hospital",
    type: "hospital",
    city: "Karachi",
    area: "Stadium Road",
    hours: "Emergency 24/7",
    services: ["Emergency", "Blood bank", "Transfusion medicine"],
    contactLabel: "Blood bank desk (demo)",
    demoPhone: "0300-0000037",
    note: "Runs its own donor programme alongside emergency requests.",
  },
  {
    id: "city-blood-bank-islamabad",
    name: "City Blood Bank",
    type: "blood-bank",
    city: "Islamabad",
    area: "Blue Area",
    hours: "9 AM – 9 PM, daily",
    services: ["Donation centre", "Component separation"],
    contactLabel: "Donor desk (demo)",
    demoPhone: "0300-0000038",
    note: "Walk-in donation centre for Islamabad donors between camps.",
  },
];

/** Cities present in the directory, in first-appearance order. */
export function facilityCities(facilities: Facility[] = FACILITIES): string[] {
  return [...new Set(facilities.map((f) => f.city))];
}

export interface FacilityFilter {
  query?: string;
  city?: string; // "All" or a city name
  type?: FacilityType | "all";
}

/** Filter the directory by free text, city and facility type. */
export function filterFacilities(
  facilities: Facility[],
  { query = "", city = "All", type = "all" }: FacilityFilter,
): Facility[] {
  const q = query.trim().toLowerCase();
  return facilities.filter((f) => {
    if (city !== "All" && f.city !== city) return false;
    if (type !== "all" && f.type !== type) return false;
    if (!q) return true;
    const haystack = [f.name, f.city, f.area, ...f.services]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
