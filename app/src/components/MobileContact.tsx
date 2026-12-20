import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { phone, quoteUrl, serviceForPath, trackQuoteClick } from "@/lib/projectQuote";

const ownActions = new Set([
  "/villa-construction-cost-calculator-riyadh", "/villa-finishing-price-riyadh",
  "/decor/wood", "/decor/shipboard", "/decor/marble", "/create-account", "/activate-account",
]);

export default function MobileContact() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const service = serviceForPath(path);
  const [visibleFormPath, setVisibleFormPath] = useState<string>();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisibleFormPath(entry.isIntersecting ? path : undefined));
    const form = document.getElementById("project-quote");
    if (form) observer.observe(form);
    return () => observer.disconnect();
  }, [path]);

  if (ownActions.has(path)) return null;
  const isProject = service || !path || path === "/offers" || path === "/projects";
  if (!isProject) {
    return (
      <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3 lg:hidden">
        <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب"
          className="grid h-12 w-12 place-items-center rounded-full bg-emerald-700 text-white shadow-lg">
          <MessageCircle size={23} />
        </a>
        <a href={`tel:+${phone}`} aria-label="اتصال مباشر" className="grid h-12 w-12 place-items-center rounded-full bg-gold text-black shadow-lg">
          <Phone size={21} />
        </a>
      </div>
    );
  }

  if (visibleFormPath === path) return null;
  return (
    <div className="lg:hidden">
      <div className="h-[calc(4.25rem+env(safe-area-inset-bottom))]" />
      <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center gap-2 border-t border-black/10 bg-white p-2.5 pb-[calc(.625rem+env(safe-area-inset-bottom))] text-sm font-bold text-black shadow-[0_-4px_15px_#0001]">
        <a href={quoteUrl(service)} target="_blank" rel="noopener noreferrer" onClick={() => trackQuoteClick(service, "whatsapp")}
          className="flex min-h-12 max-w-sm flex-1 items-center justify-center gap-2 rounded-xl bg-gold">
          <MessageCircle size={19} aria-hidden="true" /> تسعير عبر واتساب
        </a>
        <a href={`tel:+${phone}`} onClick={() => trackQuoteClick(service, "phone")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-stone-300 px-5">
          <Phone size={17} aria-hidden="true" /> اتصال
        </a>
      </div>
    </div>
  );
}
