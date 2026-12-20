import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { phone, quoteUrl, services, trackQuoteClick, type Service } from "@/lib/projectQuote";

type Props = { initialService?: Service; compact?: boolean };

const field = "mt-1.5 block w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base font-medium text-stone-950 outline-none placeholder:text-sm placeholder:text-stone-500 focus:border-amber-600 focus:ring-2 focus:ring-gold/50";

export default function ProjectQuote({ initialService = "construction", compact = false }: Props) {
  const { search } = useLocation();
  const [service, setService] = useState<Service>(() => {
    const selected = new URLSearchParams(search).get("service");
    return selected && Object.hasOwn(services, selected) ? selected as Service : initialService;
  });

  function openQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const url = quoteUrl(service, String(form.get("district") ?? ""), String(form.get("details") ?? ""));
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
      <div className={compact ? "rounded-3xl bg-white px-5 py-6 shadow-2xl sm:p-8" : "mx-auto max-w-5xl rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-9"}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-stone-950">
          <h2 id="quote-heading" className="text-2xl font-extrabold leading-relaxed">اطلب عرض سعر</h2>
          <a href={`tel:+${phone}`} onClick={() => trackQuoteClick(service, "phone")}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline decoration-gold underline-offset-4">
            <Phone size={16} aria-hidden="true" /> اتصال مباشر
          </a>
        </div>
        <form onSubmit={openQuote} className={`mt-3 grid gap-3 text-right text-sm font-bold text-stone-800 ${compact ? "" : "sm:grid-cols-2 sm:gap-5"}`} data-clarity-mask="true">
          <label className="min-w-0">نوع العمل
            <select className={field} value={service} onChange={event => setService(event.target.value as Service)}>
              {Object.entries(services).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
            </select>
          </label>
          <label className="min-w-0">الحي <span className="font-normal text-stone-500">(اختياري)</span>
            <input className={field} name="district" maxLength={60} placeholder="الياسمين" />
          </label>
          <label className="col-span-full min-w-0">تفاصيل المشروع <span className="font-normal text-stone-500">(اختياري)</span>
            <textarea className={`${field} resize-y leading-6`} rows={2} name="details" maxLength={480}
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
      </div>
    </section>
  );
}
