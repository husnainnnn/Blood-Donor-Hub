// WhatsApp connect button. Rendered only for donors who explicitly
// opted in to WhatsApp contact — donorWhatsAppLink returns null
// without that consent, and this component renders nothing then.

import type { Donor } from "@/lib/donors";
import { donorWhatsAppLink } from "@/lib/whatsapp";

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.1Z" />
    </svg>
  );
}

export default function WhatsAppButton({
  donor,
  label = "WhatsApp",
}: {
  donor: Donor;
  label?: string;
}) {
  const link = donorWhatsAppLink(donor);
  if (!link) return null;
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
      title={`${donor.name} agreed to be contacted on WhatsApp`}
    >
      <WhatsAppIcon />
      {label}
    </a>
  );
}
