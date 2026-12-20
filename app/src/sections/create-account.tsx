import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import SeoHead from "@/components/SeoHead";
import { useCampaignActive } from "@/hooks/useCampaignActive";
import { campaignLabel, campaignTerms, standardBenefit } from "@/lib/campaign";
import { TAX_NOTE } from "@/lib/estimateRates";
import { estimateLevelLabel, normalizeSaudiPhone } from "@/lib/signupInputs";

type LocationState = {
  area?: number;
  finishing_level?: string;
  estimated_cost?: number;
  source?: string;
  work_type?: "turnkey" | "finishing" | "bone";
  returnTo?: string;
};

const construction = "/villa-construction-cost-calculator-riyadh/";
const finishing = "/villa-finishing-price-riyadh/";
const offers = "/offers/#project-quote";

// Accept only the exact local paths, query parameters and anchors emitted by the calculators.
function calculatorReturn(source: string, path?: string) {
  if (source === "construction") {
    const target = typeof path === "string" && path.startsWith(construction)
      ? path.slice(construction.length)
      : "";
    const safe = /^(?:\?service=(?:bone|(?:finishing|turnkey)(?:&level=(?:commercial|standard|luxury))?))?#estimate$/;
    return construction + (safe.test(target) ? target : "#estimate");
  }
  if (source === "finishing") {
    const target = typeof path === "string" && path.startsWith(finishing)
      ? path.slice(finishing.length)
      : "";
    const safe = /^(?:\?category=(?:wood(?:&model=(?:N00[2-9]|N01[0-8]|F[1-8]))?|marble(?:&model=[A-OQ-UZ])?|shipboard(?:&model=SB(?:0[1-9]|1\d|2[0-4]))?))?#boq$/;
    return finishing + (safe.test(target) ? target : "#boq");
  }
  return "";
}

function positive(value?: number) {
  return typeof value === "number" && value > 0 && Number.isSafeInteger(Math.round(value)) ? value : null;
}

const field = "mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-3 text-base font-normal text-stone-950 outline-none placeholder:text-stone-500 focus:border-amber-600 focus:ring-2 focus:ring-gold/50";

export default function CreateAccountSection() {
  const location = useLocation();
  const active = useCampaignActive();
  const fromOffer = new URLSearchParams(location.search).get("source") === "offers-3-discount";
  const state = (location.state ?? {}) as LocationState;
  const source = fromOffer && active ? "offers-3-discount"
    : state.source === "construction" || state.source === "finishing" ? state.source : "calculator";
  const returnTo = fromOffer ? offers : calculatorReturn(source, state.returnTo);
  const estimate = !fromOffer && returnTo ? positive(state.estimated_cost) : null;
  const area = estimate && source === "construction" ? positive(state.area) : null;
  const work = source === "construction" ? state.work_type : undefined;
  const apiSource = work === "finishing" ? "construction_finishing"
    : work === "bone" ? "construction_bone" : source;
  const level = estimate && source === "finishing" ? "boq"
    : estimate && source === "construction" && state.finishing_level && estimateLevelLabel(state.finishing_level)
      ? state.finishing_level : null;
  const summaryTitle = source === "finishing" ? "تقدير بنود التشطيب المختارة"
    : work === "finishing" ? "تقدير التشطيب الكامل"
      : work === "turnkey" ? "تقدير البناء والتشطيب تسليم مفتاح"
        : work === "bone" ? "تقدير أعمال العظم" : "تقدير تكلفة مشروعك";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const phone = normalizeSaudiPhone(String(form.get("phone") ?? ""));

    if (!name || !email) {
      setError("يرجى إدخال اسمك وبريدك الإلكتروني.");
      return;
    }
    if (!phone) {
      setError("أدخل رقم جوال سعودي يبدأ بـ 05 أو بمفتاح السعودية ‎+966 أو 00966.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/signup-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, phone, source: apiSource, area, finishing_level: level, estimated_cost: estimate }),
      });
      const data = await res.json().catch(() => null);
      if ((res.ok && data?.success === true) || (res.status === 409 && data?.resendActivation === true)) {
        setSent(true);
        window.scrollTo({ top: 0, behavior: "instant" });
      } else if (res.status === 409) {
        setError("هذا الرقم مسجّل. راجع بريدك الإلكتروني أو تواصل معنا إذا تعذّر الدخول.");
      } else if (res.status === 400) {
        setError("راجع الاسم ورقم الجوال والبريد الإلكتروني ثم حاول مجددًا.");
      } else {
        setError("تعذّر إرسال رابط التفعيل الآن. حاول مجددًا بعد قليل.");
      }
    } catch {
      setError("تعذّر الاتصال بالموقع. تحقق من اتصالك ثم أعد المحاولة.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SeoHead
        title="إنشاء حساب العميل | بنيان الهرم للمقاولات"
        description="إنشاء حساب العميل لمتابعة المشروع والحصول على العروض."
        canonical="https://pybcco.com/create-account/"
        robots="noindex,follow"
      />

      <main dir="rtl" className="bg-stone-50 px-4 pb-16 pt-24 text-stone-950">
        <div className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
          <h1 className="text-2xl font-extrabold leading-relaxed sm:text-3xl">
            {sent ? "راجع بريدك الإلكتروني" : "إنشاء حساب عميل"}
          </h1>
          <p className="mt-2 leading-8 text-stone-700" role="status">
            {sent
              ? "أرسلنا رابط التفعيل إلى بريدك. افتح الرابط لإكمال التسجيل وتحقق من البريد غير المرغوب فيه إذا لم تجده."
              : estimate
                ? "فعّل حسابك عبر البريد الإلكتروني لحفظ إجمالي التقدير."
                : "استخدم بريدك الإلكتروني لتفعيل الحساب ومتابعة مشروعك عبر بوابة العملاء."}
          </p>

          {estimate !== null && (
            <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <h2 className="text-sm font-bold text-stone-700">
                {summaryTitle}
              </h2>
              <p className="mt-1 text-2xl font-extrabold">
                {Math.round(estimate).toLocaleString("ar-SA")} ريال
              </p>
              {area !== null && (
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <span>المساحة {area.toLocaleString("ar-SA")} م²</span>
                  {level && level !== "boq" && level !== "bone" && <span>المستوى {estimateLevelLabel(level)}</span>}
                </div>
              )}
              <p className="mt-2 text-sm leading-6 text-stone-700">{TAX_NOTE}</p>
            </section>
          )}

          {returnTo && (
            <Link to={returnTo} className="mt-2 inline-flex min-h-11 items-center font-bold text-amber-900 underline decoration-gold underline-offset-4">
              {fromOffer ? "العودة إلى طلب عرض السعر" : "العودة إلى الحاسبة"}
            </Link>
          )}

          {sent ? (
            <div className="mt-3">
              <button type="button" className="min-h-11 text-sm font-bold underline underline-offset-4" onClick={() => setSent(false)}>
                تصحيح بيانات التسجيل
              </button>
            </div>
          ) : (
            <>
              <details open={estimate === null} className="mt-3 rounded-xl border-r-4 border-gold bg-stone-50 px-4 py-3">
                <summary className="cursor-pointer text-sm font-extrabold leading-7 sm:text-base">
                  {active ? campaignLabel : standardBenefit}
                  <span className="mr-2 inline-block text-xs font-bold text-amber-900 underline underline-offset-4">الشروط والمزايا</span>
                </summary>
                {active && <p className="mt-1 text-sm leading-7 text-stone-700">{campaignTerms}</p>}
                <p className="mt-1 text-sm leading-7 text-stone-700">تشمل مزايا الحساب ضمانًا إضافيًا لمدة 6 أشهر ومتابعة المشروع عبر بوابة العملاء.</p>
              </details>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4" data-clarity-mask="true">
                <label className="block text-sm font-bold">
                  الاسم الكامل
                  <input className={field} name="name" type="text" autoComplete="name" required maxLength={100} />
                </label>
                <label className="block text-sm font-bold">
                  رقم الجوال السعودي
                  <input className={field} name="phone" type="tel" autoComplete="tel" inputMode="tel" required
                    maxLength={32} dir="ltr" placeholder="05XXXXXXXX  /  +966 5X XXX XXXX" />
                </label>
                <label className="block text-sm font-bold">
                  البريد الإلكتروني
                  <input className={field} name="email" type="email" autoComplete="email" required
                    maxLength={254} dir="ltr" placeholder="name@example.com" />
                </label>
                {error && <p role="alert" className="text-sm font-bold leading-7 text-red-800">{error}</p>}
                <button type="submit" disabled={loading}
                  className="min-h-12 w-full rounded-xl bg-gold px-4 py-3 font-bold text-black transition hover:bg-gold-400 disabled:opacity-60">
                  {loading ? "جارٍ الإرسال..." : "إرسال رابط التفعيل"}
                </button>
                <p className="text-center text-sm text-stone-600">
                  <Link to="/privacy-policy/" className="underline underline-offset-4">سياسة الخصوصية</Link>
                </p>
              </form>
            </>
          )}
        </div>
      </main>
    </>
  );
}
