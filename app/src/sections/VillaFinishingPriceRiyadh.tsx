import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import BoqCalculator, { type SavedBoqItem } from "@/components/BoqCalculator";
import SeoHead from "@/components/SeoHead";
import { Link, useLocation } from "react-router-dom";
import { phone, trackQuoteClick } from "@/lib/projectQuote";
import { BONE_RATE, FINISHING_RATES, TAX_NOTE } from "@/lib/estimateRates";

type ActivatedUser = {
  phone: string;
  activatedAt: string;
  hasProject: boolean;
  clientId: string | null;
};

const ACTIVATED_USER_STORAGE_KEY = "pybcco_activated_user";
const DECOR_CATEGORY = "تكسيات بديل خشب و رخام و شيبورد";

const catalog = {
  wood: { title: "بديل الخشب", code: /^(N00[2-9]|N01[0-8]|F[1-8])$/ },
  marble: { title: "بديل الرخام", code: /^[A-OQ-UZ]$/ },
  shipboard: { title: "بديل الشيبورد", code: /^SB(0[1-9]|1\d|2[0-4])$/ },
};

function readProduct(search: string) {
  const params = new URLSearchParams(search);
  const category = params.get("category");
  if (category !== "wood" && category !== "shipboard" && category !== "marble") return null;
  let code = (params.get("model") || "").toUpperCase();
  if (category === "shipboard" && /^\d{1,2}$/.test(code)) {
    code = `SB${code.padStart(2, "0")}`;
  }
  const product = catalog[category];
  const model = product.code.test(code) ? code : "";
  return {
    label: [product.title, model].filter(Boolean).join(" "),
    itemPrefix: product.title.replace("بديل ال", "بديل "),
    href: `/decor/${category}/${model ? "#" + model : ""}`,
    search: `?category=${category}${model ? "&model=" + model : ""}`,
  };
}

const finishingAnswer = `تقدير التشطيب الكامل لكل متر مربع من مسطحات البناء هو ${FINISHING_RATES.commercial} ريال للتجاري و${FINISHING_RATES.standard} ريال للقياسي و${FINISHING_RATES.luxury} ريال للفاخر. تُحسب البنود المنفردة وفق كمياتها وأسعارها الخاصة. ${TAX_NOTE}`;

function formatSAR(value: number) {
  return new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(
    Math.round(value)
  );
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 12,
  }).format(value);
}

function normalizeUnit(unit: string) {
  const clean = String(unit || "").trim();

  if (["m2", "m²", "م2", "م²", "2p"].includes(clean)) {
    return "م²";
  }

  if (["lm", "m", "م", "متر", "متر طولي"].includes(clean)) {
    return "متر طولي";
  }

  if (["pcs", "pc", "no", "nos", "عدد", "قطعة", "مقطوعة"].includes(clean)) {
    return "مقطوعة";
  }

  return clean || "وحدة";
}

function trackEvent(eventName: string, params?: Record<string, unknown>) {
  try {
    const { gtag } = window as Window & { gtag?: (...args: unknown[]) => void };
    if (typeof gtag === "function") {
      gtag("event", eventName, params || {});
    }
  } catch {
    // Ignore tracking errors so the calculator never breaks for the user.
  }
}

export default function VillaFinishingPriceRiyadh() {
  const title = "حاسبة تكلفة التشطيب التفصيلية بالرياض 2026 | بنيان الهرم";
  const description =
    "احسب تكلفة التشطيب في الرياض حسب البنود والكميات، واحفظ التقدير في حسابك أو اطلب عرض سعر للتنفيذ عبر واتساب.";
  const canonical = "https://pybcco.com/villa-finishing-price-riyadh";
  const lumpsumCalculatorUrl = "/villa-construction-cost-calculator-riyadh/?service=finishing&level=standard";
  const location = useLocation();
  const product = readProduct(location.search);
  const storageKey = "pybcco:boq:v1" + (product?.search ?? "");
  const returnTo = `/villa-finishing-price-riyadh/${product?.search ?? ""}#boq`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "كم سعر تشطيب المتر في الرياض؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: finishingAnswer,
        },
      },
      {
        "@type": "Question",
        name: "هل الأسعار في الحاسبة نهائية؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "الأسعار تقديرية لتكوين تصور واضح، ويتم اعتماد السعر النهائي بعد المعاينة وتثبيت نطاق العمل والمواد.",
        },
      },
      {
        "@type": "Question",
        name: "هل السعر شامل المواد والعمالة؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "الحاسبة التفصيلية الحالية مخصصة لتقدير البنود والكميات والإضافات، أما السعر النهائي وشمولية المواد والعمالة فيتم تثبيتهما بعد المعاينة واعتماد نطاق العمل.",
        },
      },
      {
        "@type": "Question",
        name: "ما الفرق بين التشطيب التجاري والقياسي والفاخر؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "الفرق يكون في جودة المواد وتفاصيل التنفيذ ونوعية التشطيبات والإكسسوارات، وكل مستوى يناسب ميزانية مختلفة.",
        },
      },
      {
        "@type": "Question",
        name: "كم مدة تشطيب فيلا في الرياض عادة؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "مدة تشطيب الفيلا غالباً تتراوح بين 4 إلى 12 أسبوع حسب المساحة ونوع التشطيب وتوفر المواد.",
        },
      },
      {
        "@type": "Question",
        name: "هل تقدمون معاينة مجانية داخل الرياض؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نعم، نوفر معاينة مجانية داخل مدينة الرياض لتقييم المشروع وتحديد السعر النهائي بدقة.",
        },
      },
    ],
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "حاسبة تكلفة التشطيب التفصيلية بالرياض 2026",
    url: canonical,
  };

  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "حاسبة تكلفة التشطيب التفصيلية بالرياض 2026",
    url: canonical,
    applicationCategory: "Calculator",
    operatingSystem: "All",
    description:
      "حاسبة مجانية لتقدير تكلفة التشطيب التفصيلية في الرياض مع إمكانية إضافة البنود والكميات وحساب الإجمالي النهائي.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "SAR",
    },
  };

  const level = "standard";
  const [activatedUser, setActivatedUser] = useState<ActivatedUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const [boqItems, setBoqItems] = useState<SavedBoqItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ACTIVATED_USER_STORAGE_KEY);

      if (!raw) {
        setActivatedUser(null);
        return;
      }

      const parsed = JSON.parse(raw) as ActivatedUser;

      if (parsed?.phone) {
        setActivatedUser(parsed);
      } else {
        setActivatedUser(null);
      }
    } catch {
      setActivatedUser(null);
    }
  }, []);

  const grandTotal = boqItems.reduce((sum, item) => sum + item.total, 0);

  const itemsForSaving = useMemo(() => {
    return boqItems
      .map((item) => ({
        title: String(item?.title || "").trim(),
        quantity: Number(item?.quantity || 0),
        unit: normalizeUnit(String(item?.unit || "").trim()),
        total: Number(item?.total || 0),
      }))
      .filter((item) => item.title && item.total > 0);
  }, [boqItems]);

  const productLabel = product?.label;
  const waLink = useMemo(() => {
    if (grandTotal <= 0 || itemsForSaving.length === 0) return null;

    const text = [
      "السلام عليكم، أود طلب عرض سعر لتنفيذ أعمال التشطيب التالية.",
      ...(productLabel ? [`المرجع من المتجر: ${productLabel}`] : []),
      ...itemsForSaving.map((item, index) =>
        `${index + 1}. ${item.title} — ${formatQuantity(item.quantity)} ${item.unit} (${formatSAR(item.total)} ريال)`
      ),
      `الإجمالي التقديري من الحاسبة: ${formatSAR(grandTotal)} ريال`,
      TAX_NOTE,
      canonical,
    ].join("\n");

    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }, [itemsForSaving, grandTotal, canonical, productLabel]);

  const handleSaveEstimate = async () => {
    setSaveMessage("");

    if (!activatedUser?.phone) {
      setSaveMessage("يجب تفعيل الحساب أولًا حتى تتمكن من حفظ التقدير.");
      return;
    }

    if (grandTotal <= 0) {
      setSaveMessage("أدخل بيانات صحيحة أولًا قبل حفظ التقدير.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch("/api/save-calculator-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: activatedUser.phone,
          area: null,
          finishing_level: "boq",
          estimated_cost: grandTotal,
          grand_total: grandTotal,
          work_type: "finishing",
          extras_total: grandTotal,
          base_total: 0,
          items_json: itemsForSaving,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setSaveMessage(data?.error || "تعذر حفظ التقدير.");
        return;
      }

      setSaveMessage("تم حفظ التقدير داخل حسابك بنجاح.");
    } catch {
      setSaveMessage("حدث خطأ في الاتصال أثناء الحفظ.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white" dir="rtl">
      <SeoHead
        title={title}
        description={description}
        canonical={canonical}
        ogImage="https://pybcco.com/images/VillaFinishingPriceRiyadh.webp"
        jsonLd={[webPageSchema, webApplicationSchema, faqSchema]}
      />

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src="/images/VillaFinishingPriceRiyadh.webp"
          alt="حاسبة تكلفة التشطيب التفصيلية بالرياض"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-black/65" />
        <div
          className="absolute inset-0 opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at top, rgba(245, 158, 11, 0.25), transparent 60%)",
          }}
        />

        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gold">
            حاسبة تكلفة التشطيب التفصيلية بالرياض 2026
          </h1>

          <p className="mt-6 text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            حدّد بنود التشطيب والكميات للحصول على تقدير تفصيلي، أو استخدم{" "}
            <Link className="text-gold font-bold underline" to={lumpsumCalculatorUrl}>حاسبة التشطيب بالمتر</Link>{" "}
            لتقدير مشروع كامل.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg"
              onClick={() => {
                trackEvent("phone_click", {
                  source: "villa_finishing_price_hero",
                });
                trackQuoteClick("finishing", "phone");
                window.location.href = `tel:+${phone}`;
              }}
            >
              اتصال مباشر
            </Button>

            <Button
              className="bg-white/10 border border-white/15 text-white font-bold px-8 py-6 text-lg hover:bg-white/15"
              onClick={() => {
                const el = document.getElementById("calc");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            >
              احسب الآن
            </Button>
          </div>
        </div>
      </section>

      <section id="calc" className="container mx-auto px-4 py-14">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="rounded-2xl border border-gold/20 bg-gold/5 p-4 md:p-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="text-sm md:text-base font-bold text-gold">
                  هل تريد تقدير تكلفة التشطيب الكامل؟
                </div>
                <div className="mt-1 text-sm text-white/75 leading-7">
                  أدخل إجمالي مسطحات البناء واختر مستوى التشطيب في حاسبة المتر.
                </div>
              </div>

              <a
                href={lumpsumCalculatorUrl}
                className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-extrabold text-black hover:opacity-90 transition"
              >
                فتح حاسبة المقطوعية
              </a>
            </div>
          </div>

          <div
            className="scroll-mt-24 rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-5 md:p-7"
            id="boq"
          >
            <h2 className="text-xl font-extrabold">بنود التشطيب والكميات</h2>
            {product && (
              <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm leading-6">
                <Link to={product.href} className="font-bold text-gold underline">
                  العودة إلى {product.label}
                </Link>
                <p className="mt-1">
                  البنود المميزة تقديرات عامة. أضف الكمية حسب الوحدة وسنرفق الموديل بطلبك لتأكيد سعره.
                </p>
              </div>
            )}
            <p className="mt-2 text-sm text-white/75 leading-6">
              تتحدث التكلفة عند إدخال الكميات. تبقى بنودك المختارة في التقدير عند تغيير القسم.
            </p>
            <BoqCalculator
              key={storageKey}
              storageKey={storageKey}
              initialCategory={product ? DECOR_CATEGORY : "الكل"}
              preferredItem={product?.itemPrefix}
              level={level}
              onItemsChange={setBoqItems}
            />

            {waLink && (
              <div className="sticky bottom-3 z-30 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/40 bg-neutral-950 p-3 shadow-xl md:p-5">
                <div className="text-xs text-white/80" aria-live="polite">
                  الإجمالي التقديري
                  <div className="mt-1 text-lg font-extrabold text-gold">
                    {formatSAR(grandTotal)} ريال
                  </div>
                  <p className="mt-1 leading-5">{TAX_NOTE}</p>
                </div>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent("whatsapp_click", {
                      source: window.matchMedia("(max-width: 767px)").matches
                        ? "villa_finishing_price_mobile_sticky"
                        : "villa_finishing_price_result",
                      estimate_value: grandTotal,
                      items_count: itemsForSaving.length,
                    });
                    trackQuoteClick("finishing", "whatsapp");
                  }}
                  className="inline-flex grow items-center justify-center rounded-xl bg-gold px-4 py-3 text-center text-sm font-extrabold text-black hover:opacity-90 transition md:grow-0"
                >
                  اطلب عرض سعر عبر واتساب
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {waLink && (
        <section className="container mx-auto px-4 pb-10">
          <div className="max-w-4xl mx-auto">
            <div className="rounded-2xl border border-gold/30 bg-gold/10 p-5 md:p-6">
              <div className="text-base md:text-lg font-extrabold text-gold">
                حفظ تقدير التشطيب
              </div>

              <p className="mt-2 text-sm md:text-base text-white/85 leading-8">
                يمكنك حفظ البنود في حسابك للرجوع إليها لاحقًا. لا يلزم التسجيل لطلب عرض سعر عبر واتساب.
              </p>

              <div className="mt-4 flex flex-col md:flex-row gap-3">
                {activatedUser?.phone ? (
                  <button
                    type="button"
                    onClick={handleSaveEstimate}
                    disabled={saving}
                    className="inline-flex items-center justify-center rounded-lg border border-gold/40 bg-gold/10 px-5 py-3 text-sm font-extrabold text-gold hover:bg-gold/15 transition disabled:opacity-60"
                  >
                    {saving ? "جارٍ حفظ التقدير..." : "حفظ التقدير داخل حسابي"}
                  </button>
                ) : (
                  <Link
                    to="/create-account/"
                    state={{ source: "finishing", finishing_level: "boq", estimated_cost: grandTotal, returnTo }}
                    className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/15 transition"
                  >
                    إنشاء حساب لحفظ التقدير
                  </Link>
                )}

                <Link
                  to={lumpsumCalculatorUrl}
                  className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 transition"
                >
                  الانتقال إلى حاسبة المقطوعية
                </Link>
              </div>

              {saveMessage && (
                <div className="mt-3 text-sm text-white/85">{saveMessage}</div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-14 text-right max-w-4xl">
        <h2 className="text-2xl md:text-3xl font-bold text-gold">
          متى تستخدم الحاسبة التفصيلية ومتى تستخدم حاسبة المقطوعية؟
        </h2>

        <p className="mt-4 text-white/80 leading-relaxed">
          استخدم البنود إذا كنت تريد تنفيذ أعمال محددة. لتقدير تشطيب فيلا كاملة، احسب إجمالي مسطحات البناء بالمتر المربع دون مساحة الأرض. الأمثلة التالية للتشطيب وحده، وتستثني أعمال العظم المقدّرة بمبلغ {BONE_RATE} ريال للمتر المربع. {TAX_NOTE}
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { a: 250, label: "فيلا 250م²" },
            { a: 300, label: "فيلا 300م²" },
            { a: 400, label: "فيلا 400م²" },
          ].map((x, i) => {
            const commercial = x.a * FINISHING_RATES.commercial;
            const standard = x.a * FINISHING_RATES.standard;
            const luxury = x.a * FINISHING_RATES.luxury;

            return (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/5 p-5"
              >
                <div className="text-lg font-extrabold text-white">{x.label}</div>
                <div className="mt-3 text-sm text-white/70 space-y-2">
                  <div>
                    تجاري:{" "}
                    <span className="text-white font-bold">
                      {formatSAR(commercial)} ريال
                    </span>
                  </div>
                  <div>
                    قياسي:{" "}
                    <span className="text-white font-bold">
                      {formatSAR(standard)} ريال
                    </span>
                  </div>
                  <div>
                    فاخر:{" "}
                    <span className="text-white font-bold">
                      {formatSAR(luxury)} ريال
                    </span>
                  </div>
                </div>
                <div className="mt-3 text-xs text-white/50">
                  * تقديري وقد يختلف حسب المواد ونطاق العمل والمعاينة.
                </div>
              </div>
            );
          })}
        </div>

        <h2 className="mt-12 text-2xl md:text-3xl font-bold text-gold">
          سعر المتر لتشطيب الفلل في الرياض 2026
        </h2>

        <p className="mt-4 text-white/80 leading-relaxed">
          كثير من العملاء يبحثون عن “سعر المتر”، لكن السعر الحقيقي يتغير حسب نوع
          المواد، مستوى التشطيب، وعدد دورات المياه والمطابخ، ومستوى الجبس
          والإضاءة، وحجم الأعمال الإضافية. لذلك نعتمد في PYBCCO على الحسبة
          الإجمالية لإعطائك رقم أقرب للواقع مع الحفاظ على الشفافية.
        </p>

        <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5 text-white/80 text-sm leading-relaxed">
          <div className="font-bold text-white mb-2">متى يزيد السعر عادة؟</div>
          <ul className="space-y-2">
            <li>✔️ عند اختيار مواد أعلى جودة (أرضيات/دهانات/أبواب/رخام...)</li>
            <li>✔️ زيادة الأعمال المخفية: عزل، تمديدات، معالجة عيوب، إعادة تأهيل</li>
            <li>✔️ التفاصيل: جبس مع إضاءة معقدة، أعمال خشب ديكوري، رخام/ستون</li>
            <li>✔️ كثرة دورات المياه والمطابخ والتجهيزات</li>
          </ul>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14 text-right max-w-4xl">
        <h2 className="text-2xl font-bold text-gold mb-4">
          ما الذي يؤثر على تكلفة التشطيب؟
        </h2>

        <ul className="space-y-3 text-white/80">
          <li>✔️ نوع الأرضيات (بورسلان – رخام – باركيه)</li>
          <li>✔️ نوع الدهانات والعزل</li>
          <li>✔️ مستوى الأسقف الجبسية والإضاءة</li>
          <li>✔️ عدد دورات المياه والمطابخ</li>
          <li>✔️ مستوى التشطيب المطلوب</li>
        </ul>
      </section>

      <section className="container mx-auto px-4 pb-6 text-right max-w-4xl">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h2 className="text-xl md:text-2xl font-bold text-gold">
            بعد ما تحدد الميزانية… تابع التنفيذ بشفافية كاملة
          </h2>

          <p className="mt-4 text-white/80 leading-relaxed">
            في PYBCCO لا نكتفي بحساب التكلفة فقط، بل ندير مشروعك عبر{" "}
            <Link
              to="/project-tracking-system-riyadh"
              className="text-gold font-bold hover:underline"
            >
              نظام متابعة رقمي احترافي
            </Link>{" "}
            يتيح لك متابعة نسبة الإنجاز، مراجعة الدفعات، تحميل العقود، والاطلاع
            على التحديثات بالصور ضمن حساب العميل — لحفظ حقوقك ووضوح كل مرحلة.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-gold/20 bg-gold/5 p-5">
          <div className="text-lg font-extrabold text-gold">
            تريد معرفة التكلفة المقطوعية للمشروع بالكامل؟
          </div>

          <p className="mt-2 text-white/80 leading-7">
            إذا كنت تريد حسابًا سريعًا يشمل المشروع بشكل إجمالي، فانتقل إلى حاسبة
            المقطوعية.
          </p>

          <div className="mt-4">
            <a
              href={lumpsumCalculatorUrl}
              className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-extrabold text-black hover:opacity-90 transition"
            >
              فتح حاسبة المقطوعية
            </a>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14 text-right max-w-4xl">
        <h2 className="text-2xl md:text-3xl font-bold text-gold mb-6">
          الأسئلة الشائعة حول تكلفة التشطيب في الرياض
        </h2>

        <div className="space-y-6 text-white/80 leading-relaxed">
          <div>
            <h3 className="font-bold text-white mb-2">
              كم سعر تشطيب المتر في الرياض؟
            </h3>
            <p>{finishingAnswer}</p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-2">
              هل الأسعار في الحاسبة نهائية؟
            </h3>
            <p>
              الأسعار تقديرية لتكوين تصور أولي، ويتم اعتماد السعر النهائي بعد
              المعاينة وتحديد التفاصيل الفنية بدقة.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-2">
              هل السعر شامل المواد والعمالة؟
            </h3>
            <p>
              الحاسبة التفصيلية الحالية مخصصة لتقدير البنود والكميات والإضافات،
              أما شمولية المواد والعمالة فيتم تثبيتها ضمن عرض السعر النهائي بعد
              المعاينة.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-2">
              ما الفرق بين التشطيب التجاري والقياسي والفاخر؟
            </h3>
            <p>
              الفرق يكون في جودة المواد وتفاصيل التنفيذ ونوعية التشطيبات
              والإكسسوارات، وكل مستوى يناسب ميزانية مختلفة.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-2">
              كم مدة تشطيب فيلا في الرياض؟
            </h3>
            <p>
              غالباً تتراوح مدة تشطيب الفيلا بين 4 إلى 12 أسبوع حسب المساحة ونوع
              التشطيب وتوفر المواد.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-2">
              هل تقدمون معاينة مجانية داخل الرياض؟
            </h3>
            <p>
              نعم، نوفر معاينة مجانية داخل مدينة الرياض لتقييم المشروع وتقديم عرض
              سعر نهائي واضح.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          صفحات مهمة <span className="text-gold">لخدماتنا</span>
        </h2>

        <p className="mt-4 text-white/70 text-center max-w-3xl mx-auto">
          تعرّف على خدمات البناء والتشطيب والترميم التي نقدمها في الرياض.
        </p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "شركة مقاولات بالرياض", href: "/construction-company-riyadh" },
            { title: "تشطيب فلل بالرياض", href: "/villa-finishing-riyadh" },
            { title: "ترميم فلل بالرياض", href: "/villa-renovation-riyadh" },
            { title: "ترميم حمامات بالرياض", href: "/bathroom-renovation-riyadh" },
            { title: "تشطيب شقق بالرياض", href: "/apartment-finishing-riyadh" },
            { title: "بناء عظم بالرياض", href: "/villa-bone-construction-riyadh" },
            {
              title: "مقاول ترميم منازل بالرياض",
              href: "/home-renovation-company-riyadh",
            },
          ].map((x, i) => (
            <a
              key={i}
              href={x.href}
              className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition text-right"
            >
              <div className="text-lg font-bold text-gold">{x.title}</div>
              <div className="mt-1 text-white/70 text-sm">اضغط لعرض التفاصيل</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
