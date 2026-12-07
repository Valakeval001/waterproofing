import Link from "next/link";
import { FileText, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { telHref, whatsappHref } from "@/lib/utils";

const WA_MESSAGE = "Hello Vala Waterproofing, I would like to enquire about your services.";

/**
 * Mobile: fixed bottom action bar (Call / WhatsApp / Quote).
 * Tablet & desktop: floating WhatsApp button.
 */
export function ContactDock({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  return (
    <>
      <a
        href={whatsappHref(whatsapp, WA_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Vala Waterproofing on WhatsApp"
        className="fixed bottom-6 right-6 z-40 hidden size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105 hover:bg-[#1ebc59] sm:flex"
      >
        <WhatsAppIcon className="size-7" />
      </a>

      <nav
        aria-label="Quick contact"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-concrete-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
      >
        <a href={telHref(phone)} className="flex flex-col items-center gap-1 py-2.5 text-xs font-bold text-navy-900">
          <Phone className="size-5" /> Call
        </a>
        <a
          href={whatsappHref(whatsapp, WA_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1 border-x border-concrete-200 py-2.5 text-xs font-bold text-[#0f7a6e]"
        >
          <WhatsAppIcon className="size-5" /> WhatsApp
        </a>
        <Link href="/contact#enquiry" className="flex flex-col items-center gap-1 bg-amber-500 py-2.5 text-xs font-bold text-navy-950">
          <FileText className="size-5" /> Get a Quote
        </Link>
      </nav>
    </>
  );
}
