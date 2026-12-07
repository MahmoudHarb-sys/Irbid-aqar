import { SUPPORT_EMAIL, SUPPORT_WHATSAPP, toIntlPhone } from "@/lib/constants";

export default function SupportContact() {
  if (!SUPPORT_EMAIL && !SUPPORT_WHATSAPP) return <span>من خلال صفحة التواصل بالموقع.</span>;
  return (
    <span className="inline-flex flex-wrap gap-3">
      {SUPPORT_EMAIL && <a className="font-bold text-brand-600" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>}
      {SUPPORT_WHATSAPP && <a className="font-bold text-brand-600" href={`https://wa.me/${toIntlPhone(SUPPORT_WHATSAPP)}`}>واتساب {SUPPORT_WHATSAPP}</a>}
    </span>
  );
}
