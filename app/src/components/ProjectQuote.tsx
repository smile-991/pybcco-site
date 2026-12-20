import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { phone, quoteUrl, services, trackQuoteClick, type Service } from "@/lib/projectQuote";

type Props = { initialService?: Service; compact?: boolean };

const field = "mt-1.5 block w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base font-medium text-stone-950 outline-none placeholder:text-sm placeholder:text-stone-500 focus:border-amber-600 focus:ring-2 focus:ring-gold/50";

type Draft = { service: Service; district: string; details: string };

// Keep free text only in memory, for the current tab's in-app navigation.
const drafts = new Map<string, Draft & { until: number }>();

export default function ProjectQuote({ initialService = "construction", compact = false }: Props) {
  const { pathname, search } = useLocation();
  const selected = new URLSearchParams(search).get("service");
  const service = selected && Object.hasOwn(services, selected) ? selected as Service : initialService;
  const page = pathname.replace(/\/$/, "");
  const draftKey = selected && service === selected && page !== "/offers" ? page + ":" + service : page;
  return <QuoteFields key={draftKey + service} draftKey={draftKey} compact={compact} initialService={service}
    explicit={!!selected && service === selected} />;
}

function QuoteFields({ draftKey, compact, initialService, explicit }: Required<Props> & { draftKey: string; explicit: boolean }) {
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = drafts.get(draftKey);
    if (saved && saved.until > Date.now() && (!explicit || saved.service === initialService)) {
      return { service: saved.service, district: saved.district, details: saved.details };
    }
    return { service: initialService, district: "", details: "" };
  });
  const { service, district, details } = draft;
  function update(next: Partial<Draft>) {
    const updated = { ...draft, ...next };
    setDraft(updated);
    drafts.set(draftKey, { ...updated, until: Date.now() + 30 * 60 * 1000 });
  }

  function openQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = quoteUrl(service, district, details);
    trackQuoteClick(service, "whatsapp");
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <section
      dir="rtl"
      id="project-quote"
      aria-labelledby="quote-heading"
      className={compact ? "min-w-0 scroll-mt-20" : "scroll-mt-16 bg-[#f7f5ef] px-4 py-10 sm:px-8 sm:py-14"}
    >
      <div className={compact ? "rounded-3xl bg-white px-4 py-4 shadow-2xl sm:p-8" : "mx-auto max-w-5xl rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-9"}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-stone-950">
          <h2 id="quote-heading" className="text-xl font-extrabold leading-relaxed sm:text-2xl">اطلب عرض سعر</h2>
          <a href={`tel:+${phone}`} onClick={() => trackQuoteClick(service, "phone")}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline decoration-gold underline-offset-4">
            <Phone size={16} aria-hidden="true" /> اتصال مباشر
          </a>
        </div>
        <form id="project-quote-form" onSubmit={openQuote} className={`mt-3 grid gap-3 text-right text-sm font-bold text-stone-800 ${compact ? "" : "sm:grid-cols-2 sm:gap-5"}`} data-clarity-mask="true">
          <label className="min-w-0">نوع العمل
            <select className={field} value={service} name="project-service" onChange={event => update({ service: event.target.value as Service })}>
              {Object.entries(services).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
            </select>
          </label>
          <label className="min-w-0">الحي <span className="font-normal text-stone-500">(اختياري)</span>
            <input className={field} name="district" value={district} onChange={event => update({ district: event.target.value })} maxLength={60} placeholder="الياسمين" />
          </label>
          <label className="col-span-full min-w-0">تفاصيل المشروع <span className="font-normal text-stone-500">(اختياري)</span>
            <textarea className={`${field} resize-y leading-6`} rows={2} name="details" value={details} onChange={event => update({ details: event.target.value })} maxLength={480}
              placeholder={services[service].example} />
          </label>
          <div className="col-span-full">
            <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-3 py-3 text-base font-extrabold text-black transition hover:bg-gold-400">
              <MessageCircle size={20} aria-hidden="true" /> متابعة عبر واتساب
            </button>
            <p className="mt-2 text-center text-xs font-medium leading-6 text-stone-600">
              يمكنك مراجعة الرسالة وإرفاق الصور أو المخططات قبل إرسالها.
            </p>
          </div>
        </form>
        {(district || details) && (
          <button type="button" onClick={() => update({ service: initialService, district: "", details: "" })}
            className="mt-1 min-h-10 px-1 text-xs text-stone-700 underline underline-offset-4">
            مسح تفاصيل الطلب
          </button>
        )}
      </div>
    </section>
  );
}
