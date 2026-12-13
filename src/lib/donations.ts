// Donation history, milestone badges and downloadable certificates.
// History comes from the donor's recorded donations; donors registered
// before history existed fall back to their single last-donation date.

import { formatDate, type DonationRecord, type Donor } from "./donors";

/** A donor's donations, newest first. */
export function donationHistory(donor: Donor): DonationRecord[] {
  const records =
    donor.donations && donor.donations.length > 0
      ? donor.donations
      : donor.lastDonation
        ? [{ id: `${donor.id}-last-donation`, date: donor.lastDonation }]
        : [];
  return [...records].sort((a, b) => b.date.localeCompare(a.date));
}

export function donationCount(donor: Donor): number {
  return donationHistory(donor).length;
}

/** One whole-blood donation can help up to three patients. */
export function livesHelpedEstimate(donor: Donor): number {
  return donationCount(donor) * 3;
}

export interface DonorBadge {
  id: string;
  name: string;
  /** Donations needed to earn this badge. */
  threshold: number;
  description: string;
}

export const DONOR_BADGES: DonorBadge[] = [
  { id: "first-drop", name: "First Drop", threshold: 1, description: "Made your first donation" },
  { id: "regular", name: "Regular Donor", threshold: 3, description: "Donated 3 times" },
  { id: "lifesaver", name: "Lifesaver", threshold: 5, description: "Donated 5 times" },
  { id: "hero", name: "Hero Donor", threshold: 10, description: "Donated 10 times" },
  { id: "legend", name: "Legend Donor", threshold: 25, description: "Donated 25 times" },
];

export function earnedBadges(donor: Donor): DonorBadge[] {
  const count = donationCount(donor);
  return DONOR_BADGES.filter((badge) => count >= badge.threshold);
}

/** Highest badge earned so far, or null before the first donation. */
export function currentBadge(donor: Donor): DonorBadge | null {
  const earned = earnedBadges(donor);
  return earned.length > 0 ? earned[earned.length - 1] : null;
}

/** Next badge to aim for, or null when every badge is earned. */
export function nextBadge(donor: Donor): DonorBadge | null {
  const count = donationCount(donor);
  return DONOR_BADGES.find((badge) => count < badge.threshold) ?? null;
}

// ---- Leaderboard ----

export interface RankedDonor {
  donor: Donor;
  /** Competition rank: tied donors share a rank (1, 2, 2, 4 …). */
  rank: number;
  donations: number;
  livesHelped: number;
}

/**
 * Top donors by recorded donations. Donors who have not donated yet
 * are not ranked. Ties break by most recent donation, then name, so
 * the order is stable between visits.
 */
export function rankDonors(donors: Donor[]): RankedDonor[] {
  const ranked = donors
    .map((donor) => ({
      donor,
      donations: donationCount(donor),
      livesHelped: livesHelpedEstimate(donor),
    }))
    .filter((entry) => entry.donations > 0)
    .sort((a, b) => {
      if (b.donations !== a.donations) return b.donations - a.donations;
      const aLast = a.donor.lastDonation ?? "";
      const bLast = b.donor.lastDonation ?? "";
      if (bLast !== aLast) return bLast.localeCompare(aLast);
      return a.donor.name.localeCompare(b.donor.name);
    });

  let rank = 0;
  return ranked.map((entry, i) => {
    if (i === 0 || entry.donations !== ranked[i - 1].donations) rank = i + 1;
    return { ...entry, rank };
  });
}

// ---- Donation certificate (downloadable SVG, generated in the browser) ----

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildCertificateSvg(donor: Donor, donation: DonationRecord): string {
  const total = donationCount(donor);
  const badge = currentBadge(donor);
  const lines = [
    `donated blood (${donor.bloodGroup}) on ${formatDate(donation.date)}`,
    donation.location ? `at ${donation.location}` : "",
    `Total donations recorded: ${total} · up to ${total * 3} lives helped`,
    badge ? `Badge earned: ${badge.name}` : "",
  ].filter(Boolean);

  const detailText = lines
    .map(
      (line, i) =>
        `<text x="600" y="${505 + i * 42}" text-anchor="middle" font-family="Georgia, serif" font-size="27" fill="#44403c">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850">
  <rect width="1200" height="850" fill="#ffffff"/>
  <rect x="28" y="28" width="1144" height="794" fill="none" stroke="#b91c1c" stroke-width="5"/>
  <rect x="48" y="48" width="1104" height="754" fill="none" stroke="#fecaca" stroke-width="2"/>
  <circle cx="600" cy="150" r="52" fill="#b91c1c"/>
  <path d="M600 112c14 18.4 28 34.4 28 49.2a28 28 0 1 1-56 0c0-14.8 14-30.8 28-49.2Z" fill="#ffffff" transform="translate(0 6)"/>
  <text x="600" y="262" text-anchor="middle" font-family="Georgia, serif" font-size="54" font-weight="bold" fill="#1c1917">Certificate of Donation</text>
  <text x="600" y="312" text-anchor="middle" font-family="Georgia, serif" font-size="25" fill="#78716c">Blood Donor Hub proudly recognises</text>
  <text x="600" y="392" text-anchor="middle" font-family="Georgia, serif" font-size="62" font-weight="bold" fill="#b91c1c">${escapeXml(donor.name)}</text>
  <text x="600" y="448" text-anchor="middle" font-family="Georgia, serif" font-size="27" fill="#44403c">${escapeXml(donor.city)} · ${escapeXml(donor.campus)}</text>
  ${detailText}
  <text x="600" y="758" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#78716c">Thank you for giving the gift of life. — Blood Donation Society</text>
</svg>`;
}

/** Download the certificate for one donation as an SVG file. */
export function downloadCertificate(donor: Donor, donation: DonationRecord): void {
  const svg = buildCertificateSvg(donor, donation);
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const safeName = donor.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
  const link = document.createElement("a");
  link.href = url;
  link.download = `Blood-Donor-Hub-Certificate-${safeName}-${donation.date}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
