// WhatsApp connect helpers.
// A WhatsApp button is only ever shown when the donor has explicitly
// opted in (whatsappConsent) at registration — see the register form.

import type { Donor } from "./donors";

/**
 * Normalise a phone number to the international digits-only form
 * wa.me expects. Pakistani local numbers (03XX-XXXXXXX) become
 * 923XX-XXXXXXX; numbers already carrying a country code are kept.
 * Returns null when the number is too short to be usable.
 */
export function whatsappNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length >= 11) return `92${digits.slice(1)}`;
  if (digits.length >= 10) return digits;
  return null;
}

/** wa.me deep link with a pre-filled message, or null for a bad number. */
export function whatsappLink(phone: string, message: string): string | null {
  const number = whatsappNumber(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Polite first message to a donor who agreed to WhatsApp contact. */
export function donorWhatsAppMessage(donor: Donor): string {
  const firstName = donor.name.split(" ")[0];
  return (
    `Assalam o Alaikum ${firstName}, I found your profile on Blood Donor Hub. ` +
    `We urgently need ${donor.bloodGroup} blood. Are you available to donate? ` +
    `Thank you so much.`
  );
}

/** WhatsApp link for a donor — null unless they gave consent. */
export function donorWhatsAppLink(donor: Donor): string | null {
  if (!donor.whatsappConsent) return null;
  return whatsappLink(donor.phone, donorWhatsAppMessage(donor));
}
