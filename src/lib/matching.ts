// Blood Donor Hub — donor/request matching + SOS alerts.
// Compatibility follows the standard red-cell transfusion rules:
// O- can give to everyone, AB+ can receive from everyone, and Rh-
// donors can give to Rh+ recipients of the same ABO group.
// Demo data only; matching runs entirely in the browser.

import {
  daysSinceDonation,
  daysUntilEligible,
  isEligible,
  type BloodGroup,
  type Donor,
} from "./donors";
import type { BloodRequest } from "./requests";

/** Blood groups that can donate TO the key group. */
export const DONOR_GROUPS_FOR: Record<BloodGroup, BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

/** Can a donor with `donorGroup` give blood to a patient with `recipientGroup`? */
export function canDonateTo(
  donorGroup: BloodGroup,
  recipientGroup: BloodGroup,
): boolean {
  return DONOR_GROUPS_FOR[recipientGroup].includes(donorGroup);
}

/** City a request's hospital is in, parsed from "Name, City". Null for "Other". */
export function requestCity(request: BloodRequest): string | null {
  const parts = request.hospital.split(",").map((p) => p.trim());
  const city = parts.length > 1 ? parts[parts.length - 1] : null;
  return city && city !== "Other" ? city : null;
}

export interface RequestMatches {
  /** Compatible donors who can donate right now (3-month rule passed). */
  eligible: Donor[];
  /** Compatible donors still inside their 3-month waiting period. */
  notYetEligible: Donor[];
}

/**
 * Matching donors for a request: compatible blood groups only.
 * Eligible matches come first — same city as the hospital first, then
 * donors who have waited longest since their last donation (first-time
 * donors first). Not-yet-eligible matches are listed after, soonest
 * eligible first, so a family can see who becomes available when.
 */
export function findMatches(
  request: BloodRequest,
  donors: Donor[],
): RequestMatches {
  const city = requestCity(request);
  const compatible = donors.filter((d) =>
    canDonateTo(d.bloodGroup, request.bloodGroup),
  );
  const byCityThenWait = (a: Donor, b: Donor) => {
    if (city) {
      const aLocal = a.city === city ? 0 : 1;
      const bLocal = b.city === city ? 0 : 1;
      if (aLocal !== bLocal) return aLocal - bLocal;
    }
    const aSince = daysSinceDonation(a.lastDonation) ?? Infinity;
    const bSince = daysSinceDonation(b.lastDonation) ?? Infinity;
    return bSince - aSince;
  };
  const eligible = compatible
    .filter((d) => isEligible(d.lastDonation))
    .sort(byCityThenWait);
  const notYetEligible = compatible
    .filter((d) => !isEligible(d.lastDonation))
    .sort(
      (a, b) =>
        daysUntilEligible(a.lastDonation) - daysUntilEligible(b.lastDonation),
    );
  return { eligible, notYetEligible };
}

/** Blood groups a donor with `donorGroup` can give TO (chart view). */
export function recipientGroupsFor(donorGroup: BloodGroup): BloodGroup[] {
  return (Object.keys(DONOR_GROUPS_FOR) as BloodGroup[]).filter((recipient) =>
    DONOR_GROUPS_FOR[recipient].includes(donorGroup),
  );
}

/** Short label for the two special groups, or null for the rest. */
export function universalLabel(group: BloodGroup): string | null {
  if (group === "O-") return "Universal donor";
  if (group === "AB+") return "Universal recipient";
  return null;
}

/** Is this request an SOS — open and critical? */
export function isSos(request: BloodRequest): boolean {
  return request.status === "open" && request.urgency === "critical";
}
