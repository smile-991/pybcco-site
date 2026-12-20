import ProjectQuote from "@/components/ProjectQuote";
import { useCampaignActive } from "@/hooks/useCampaignActive";
import { campaignLabel } from "@/lib/campaign";
import { quoteUrl, trackQuoteClick } from "@/lib/projectQuote";
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calculator,
  Phone,
  ArrowLeft,
  CheckCircle2,
  Hammer,
  Bath,
  Paintbrush2,
  Sparkles,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import SeoHead from "@/components/SeoHead";

const Contact = lazy(() => import("./Contact"));
const Team = lazy(() => import("./Team"));
const Certificates = lazy(() => import("./Certificates"));
const Partners = lazy(() => import("./Partners"));

import { GALLERY, type GalleryCat } from "../data/gallery";

function requestVisit() {
  trackQuoteClick(undefined, "whatsapp");
  window.open(quoteUrl(undefined, "", "أرغب في ترتيب معاينة للموقع."), "_blank", "noopener,noreferrer");
}

const recentWork = [
  {
    title: "بناء عظم فلل في العارض",
    scope: "تسليح القواعد وصبّ الخرسانة",
    href: "/construction-company-riyadh/",
    image: "/projects/concrete/concrete-1.webp",
    alt: "موقع تنفيذ القواعد الخرسانية لفلل حي العارض",
  },
  {
    title: "ترميم حمامات في طويق",
    scope: "السباكة وتكسية الجدران وتركيب المغاسل",
    href: "/bathroom-renovation-riyadh/#tuwaiq-project",
    image: "/projects/toaiq/toaiq-bathroom-renovation-06.webp",
    alt: "المغسلة والرفوف بعد تجديد حمام في حي طويق",
  },
  {
    title: "تجديد فيلا بالرياض قبل وبعد",
    scope: "مراحل الهدم والتجهيز والتشطيب الداخلي والخارجي",
    href: "/case-study-villa-renovation-riyadh/",
    image: "/casestudy/b6.webp",
    alt: "صالة الفيلا بعد تركيب الرفوف والإضاءة المخفية",
  },
];

const serviceImage = (
  category: GalleryCat,
  index: number,
  fallback: string,
) => GALLERY[category].items[index]?.src ?? fallback;

const SERVICES = [
  {
    title: "بناء عظم فلل",
    desc: "تنفيذ الهيكل الإنشائي وفق المخططات والمواصفات، مع إشراف هندسي ومتابعة للمراحل الأساسية.",
    href: "/villa-bone-construction-riyadh",
    icon: Hammer,
    image: serviceImage(
      "concrete",
      0,
      "/projects/concrete/concrete-1.webp",
    ),
    tag: "من الأساسات حتى اكتمال الهيكل",
  },
  {
    title: "تشطيب فلل",
    desc: "تشطيب متكامل من الأعمال التأسيسية حتى التفاصيل النهائية، بمواد مختارة وإدارة دقيقة للتنفيذ.",
    href: "/villa-finishing-riyadh",
    icon: Paintbrush2,
    image: serviceImage(
      "finishing",
      5,
      "/projects/finishing/finishing-01.webp",
    ),
    tag: "تشطيب وتسليم مفتاح",
    featured: true,
  },
  {
    title: "سعر التشطيب",
    desc: "احصل على تقدير مبدئي حسب المساحة ومستوى التشطيب قبل طلب المعاينة وعرض السعر التفصيلي.",
    href: "/villa-finishing-price-riyadh",
    icon: Calculator,
    image: serviceImage(
      "finishing",
      1,
      "/projects/finishing/finishing-02.webp",
    ),
    tag: "حاسبة فورية",
  },
  {
    title: "ترميم فلل",
    desc: "إعادة تأهيل وتجديد شامل للواجهات والمساحات الداخلية والدهانات والجبس والأرضيات حسب حالة الموقع.",
    href: "/villa-renovation-riyadh",
    icon: Sparkles,
    image: serviceImage(
      "finishing",
      2,
      "/projects/finishing/finishing-03.webp",
    ),
    tag: "تجديد وإعادة تأهيل",
  },
  {
    title: "تشطيب شقق",
    desc: "حلول عملية ومنظمة لتشطيب الشقق الجديدة أو إعادة تجهيز الشقق القائمة وفق الاحتياج والميزانية.",
    href: "/apartment-finishing-riyadh",
    icon: Paintbrush2,
    image: serviceImage(
      "finishing",
      3,
      "/projects/finishing/finishing-04.webp",
    ),
    tag: "سكني وتسليم مفتاح",
  },
  {
    title: "شركة مقاولات بالرياض",
    desc: "إدارة وتنفيذ مشاريع البناء والتشطيب والترميم والتسليم المفتاح تحت مسؤولية جهة واحدة.",
    href: "/construction-company-riyadh",
    icon: Hammer,
    image: serviceImage(
      "concrete",
      1,
      "/projects/concrete/concrete-2.webp",
    ),
    tag: "إدارة متكاملة للمشروع",
  },
  {
    title: "مقاول حي الملقا",
    desc: "خدمة معاينة وتنفيذ منظم في حي الملقا وما حوله ضمن نطاق عملنا داخل أحياء الرياض.",
    href: "/contractor-almalqa-riyadh",
    icon: MapPin,
    image: serviceImage(
      "finishing",
      4,
      "/projects/finishing/finishing-05.webp",
    ),
    tag: "تغطية محلية داخل الرياض",
  },
  {
    title: "ترميم الحمامات",
    desc: "تجديد جزئي أو كامل يشمل السباكة والعزل والبلاط والأدوات الصحية. شاهد تفاصيل مشروع حي طويق.",
    href: "/bathroom-renovation-riyadh/",
    icon: Bath,
    image: "/projects/toaiq/toaiq-bathroom-renovation-06.webp",
    tag: "من أعمالنا في طويق",
  },
];

const FAQ_ITEMS = [
  {
    q: "كيف أرتّب معاينة داخل الرياض؟",
    a: "أرسل الحي وصور الموقع أو المخطط عبر واتساب. نراجع نطاق العمل معك ونوضّح موعد المعاينة وأي رسوم قبل تأكيدها.",
  },
  {
    q: "هل تقدمون تشطيب تسليم مفتاح؟",
    a: "نعم، نقدم تشطيب تسليم مفتاح للفلل والشقق حسب المستوى المطلوب وبإشراف هندسي.",
  },
  {
    q: "هل يمكنني حساب التكلفة قبل المعاينة؟",
    a: "نعم، يمكنك استخدام حاسبة التكلفة في الموقع للحصول على تقدير مبدئي سريع حسب المساحة والمستوى.",
  },
  {
    q: "كيف أعرف ما يشمله عرض السعر؟",
    a: "حدّد ما ترغب في توريده بنفسك مثل البلاط أو الأدوات الصحية. اطلب توضيح بنود التوريد والتركيب والاستثناءات والضريبة في العرض، ومدة الضمان ونطاقه في العقد.",
  },
  {
    q: "ما هي الخدمات التي تقدمونها؟",
    a: "ننفذ بناء العظم وتشطيب الفلل والشقق وترميم المنازل والحمامات وإدارة المشاريع داخل الرياض.",
  },
];

function GalleryTabs() {
  const [cat, setCat] = useState<GalleryCat>("finishing");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const items = useMemo(() => GALLERY[cat].items.slice(0, 6), [cat]);

  const openImage = (index: number) => setSelectedIndex(index);
  const closeImage = () => setSelectedIndex(null);

  const showPrev = useCallback(() => {
    setSelectedIndex(index => index === null ? null : (index - 1 + items.length) % items.length);
  }, [items.length]);

  const showNext = useCallback(() => {
    setSelectedIndex(index => index === null ? null : (index + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImage();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedIndex, showPrev, showNext]);

  const selectedImage = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
  {[
    { key: "concrete", label: "عظم" },
    { key: "finishing", label: "تشطيب" },
    { key: "entertainment", label: "ترفيه" },
  ].map((t) => {
    const active = cat === t.key;
    return (
      <button
        key={t.key}
        type="button"
        onClick={() => {
          setCat(t.key as GalleryCat);
          setSelectedIndex(null);
        }}
        className={[
          "px-4 py-2 rounded-full text-sm font-bold transition whitespace-nowrap",
          active
            ? "bg-gold text-black"
            : "bg-black/5 text-gray-900 hover:bg-black/10",
        ].join(" ")}
      >
        {t.label}
      </button>
    );
  })}

  <Link
    to="/videos"
    className="px-4 py-2 rounded-full text-sm font-bold transition whitespace-nowrap bg-black/5 text-gray-900 hover:bg-black/10"
  >
    فيديو
  </Link>
</div>

      <div className="mt-3 text-sm text-gray-600 text-center sm:text-right">
        {GALLERY[cat].title}
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
        {items.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => openImage(i)}
            className="group rounded-2xl overflow-hidden bg-white shadow-sm border border-black/5 text-right focus:outline-none focus:ring-2 focus:ring-gold"
            aria-label={`عرض الصورة: ${img.alt}`}
          >
            <img
              src={img.src}
              alt={img.alt}
              className="w-full h-40 md:h-52 object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-3 sm:p-6"
          onClick={closeImage}
        >
          <div
            className="relative w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => setTouchStartX(e.changedTouches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const endX = e.changedTouches[0].clientX;
              const delta = endX - touchStartX;

              if (delta > 50) showPrev();
              if (delta < -50) showNext();

              setTouchStartX(null);
            }}
          >
            <button
              type="button"
              onClick={closeImage}
              className="absolute top-3 left-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 transition"
              aria-label="إغلاق الصورة"
            >
              <X className="w-5 h-5" />
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrev}
                  className="absolute right-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 transition"
                  aria-label="الصورة السابقة"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>

                <button
                  type="button"
                  onClick={showNext}
                  className="absolute left-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 transition"
                  aria-label="الصورة التالية"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </>
            )}

            <div className="overflow-hidden rounded-3xl bg-white/5 border border-white/10 shadow-2xl">
              <img
                src={selectedImage.src}
                alt={selectedImage.alt}
                className="w-full max-h-[82vh] object-contain bg-black"
              />
            </div>

            <div className="mt-4 text-center text-white/90 text-sm sm:text-base font-medium">
              {selectedImage.alt}
            </div>

            {items.length > 1 && (
              <div className="mt-2 text-center text-white/80 text-xs sm:text-sm">
                {selectedIndex! + 1} / {items.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const active = useCampaignActive();

  return (
    <main dir="rtl">
      <SeoHead
        title="شركة مقاولات بالرياض | بنيان الهرم للمقاولات"
        description="بنيان الهرم للمقاولات بالرياض. بناء فلل عظم وتسليم مفتاح، تشطيب شقق وترميم منازل وحمامات بإشراف هندسي. شاهد مشاريعنا واحسب التكلفة أو اطلب عرض سعر."
        canonical="https://pybcco.com/"
        ogImage="https://pybcco.com/images/og-home.jpg"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ_ITEMS.map((x) => ({
              "@type": "Question",
              name: x.q,
              acceptedAnswer: { "@type": "Answer", text: x.a },
            })),
          },
        ]}
      />

      <section id="hero" className="relative isolate overflow-hidden bg-[#151617] text-white">
        <img src="/projects/finishing/finishing-14.webp" alt="" fetchPriority="high" width={1600} height={1000}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-black/90 via-black/65 to-black/25" />
        <div className="container-custom grid items-center gap-5 px-4 pb-7 pt-[5.25rem] sm:gap-9 sm:px-8 sm:pb-12 sm:pt-32 lg:min-h-[720px] lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pb-20">
          <div className="min-w-0">
            <p className="flex items-center gap-3 text-sm font-bold text-gold">
              <span className="h-0.5 w-9 bg-gold" aria-hidden="true" /> بنيان الهرم للمقاولات منذ 2013
            </p>
            <h1 className="mt-3 text-[8.25vw] font-black !leading-[1.45] sm:text-5xl lg:text-[4.3vw] xl:text-[3.5rem]">
              شركة مقاولات بالرياض
              <span className="block text-gold">بناء وتشطيب وترميم</span>
            </h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-white/90 sm:text-lg sm:leading-9">
              ننفّذ بناء الفلل وتشطيب الشقق وتجديد المنازل والحمامات. أرسل مخططك أو صور الموقع لنحدّد معك بنود العمل والمواد المطلوبة.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[13px] font-bold min-[370px]:text-sm sm:text-base">
              <Link to="/construction-company-riyadh/" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-2.5 text-black hover:bg-gold-300 min-[370px]:px-4">
                مقاولات البناء <ArrowLeft size={18} aria-hidden="true" />
              </Link>
              <Link to="/bathroom-renovation-riyadh/" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/60 bg-black/35 px-2.5 hover:bg-black/60 min-[370px]:px-4">
                ترميم الحمامات <ArrowLeft size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-bold min-[370px]:text-sm sm:gap-x-5">
              <Link to="/villa-finishing-riyadh/" className="py-2 hover:text-gold">تشطيب الفلل</Link>
              <Link to="/home-renovation-company-riyadh/" className="py-2 hover:text-gold">ترميم المنازل</Link>
              <Link to="/decor/" className="py-2 hover:text-gold">متجر الديكور</Link>
            </div>
            <Link to="/offers/" className="mt-2 inline-flex items-center gap-2 border-t border-white/25 pt-3 text-sm font-bold leading-7 text-gold hover:underline sm:text-base">
              <Sparkles size={19} className="shrink-0" aria-hidden="true" />
              {active ? campaignLabel : "عروض أسعار البناء والتشطيب والترميم"}
              <ArrowLeft size={18} className="shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <ProjectQuote compact />
        </div>
      </section>

      <section aria-labelledby="project-examples" className="bg-white px-4 py-7 text-stone-950 sm:px-8 sm:py-12">
        <div className="container-custom">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h2 id="project-examples" className="text-xl font-extrabold sm:text-2xl">من مشاريعنا في الرياض</h2>
            <a href="https://maps.app.goo.gl/mQSMdPr2px1becUp8" target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-stone-800 underline decoration-amber-500 underline-offset-4">
              <MapPin size={16} aria-hidden="true" /> تقييمات العملاء على خرائط Google
            </a>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3 md:gap-5">
            {recentWork.map(work => (
              <Link key={work.href} to={work.href}
                className="group grid grid-cols-[27%_1fr_auto] items-center gap-3 overflow-hidden rounded-2xl border border-stone-200 hover:border-amber-500 md:flex md:flex-col md:items-stretch md:gap-0">
                <img src={work.image} alt={work.alt} width={500} height={320} loading="lazy" decoding="async"
                  className={`h-full min-h-24 w-full object-cover md:aspect-[2/1] md:h-auto ${work.href.includes("bathroom") ? "object-[center_68%]" : ""}`} />
                <div className="py-3 md:p-5">
                  <h3 className="text-sm font-extrabold leading-6 sm:text-lg">{work.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-stone-600 sm:text-sm">{work.scope}</p>
                </div>
                <ArrowLeft size={17} className="ml-2 text-stone-700 md:hidden" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="calculator-cta" className="scroll-mt-16 bg-[#f7f5ef]">
        <div className="container-custom flex flex-wrap items-center justify-between gap-5 px-5 py-8 sm:px-8">
          <div>
            <h2 className="text-xl font-extrabold text-stone-950 sm:text-2xl">كم يكلّف مشروعك؟</h2>
            <p className="mt-1 text-sm leading-7 text-stone-600">اختر الحاسبة المناسبة لمعرفة التكلفة قبل المعاينة.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            <Link to="/villa-construction-cost-calculator-riyadh/#calc" className="flex min-h-12 items-center gap-2 rounded-xl bg-black px-4 text-white hover:text-gold">
              <Calculator size={17} aria-hidden="true" /> حاسبة البناء
            </Link>
            <Link to="/villa-construction-cost-calculator-riyadh/?service=finishing&level=standard#calc" className="flex min-h-12 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-black hover:border-amber-600">
              حاسبة التشطيب
            </Link>
            <Link to="/bathroom-renovation-riyadh/#bathroom-estimate" className="flex min-h-12 items-center gap-2 px-3 text-stone-900 hover:underline">
              حاسبة ترميم الحمامات <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* الخدمات */}
      <section
        id="services"
        className="relative scroll-mt-16 overflow-hidden bg-[#070b16] py-10 sm:py-20 text-white"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-32 right-[8%] h-80 w-80 rounded-full bg-gold/15 blur-3xl motion-safe:animate-pulse" />
          <div className="absolute -bottom-40 left-[4%] h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.05),transparent_32%)]" />
        </div>

        <div className="container-custom relative z-10 px-4">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/10 px-4 py-2 text-sm font-bold text-gold">
              <Sparkles className="h-4 w-4" />
              خدماتنا الرئيسية
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              كل ما يحتاجه مشروعك
              <span className="block text-gold">تحت إدارة واحدة</span>
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
              من بناء العظم إلى التشطيب والترميم والتسليم المفتاح، نرتب لك نطاق
              العمل ونربط كل مرحلة بما بعدها حتى يكون التنفيذ أوضح وأسهل للمتابعة.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            {/* الخدمة الرئيسية */}
            <Link
              to={SERVICES[1].href}
              className="group relative min-h-[320px] sm:min-h-[440px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl lg:col-span-7"
            >
              <img
                src={SERVICES[1].image}
                alt="تشطيب فلل في الرياض - بنيان الهرم للمقاولات"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050812] via-[#050812]/70 to-black/10" />
              <div className="absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-gold/10 opacity-0 transition duration-500 group-hover:opacity-100" />

              <div className="relative flex h-full min-h-[320px] sm:min-h-[440px] flex-col justify-end p-6 sm:p-9">
                <div className="mb-auto flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-black/45 px-3 py-1.5 text-xs font-bold text-gold backdrop-blur-md">
                    <Sparkles className="h-4 w-4" />
                    {SERVICES[1].tag}
                  </span>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md transition group-hover:bg-gold group-hover:text-black">
                    <Paintbrush2 className="h-5 w-5" />
                  </span>
                </div>

                <div className="max-w-xl">
                  <p className="text-sm font-bold text-gold">من العظم إلى الجاهزية</p>
                  <h3 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                    تشطيب فلل وتسليم مفتاح
                  </h3>
                  <p className="mt-4 max-w-lg leading-7 text-white/75">
                    {SERVICES[1].desc}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-white/80">
                    {["كهرباء وسباكة", "جبس ودهانات", "أرضيات وأبواب", "إشراف وتسليم"].map(
                      (item) => (
                        <span
                          key={item}
                          className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 backdrop-blur-sm"
                        >
                          {item}
                        </span>
                      ),
                    )}
                  </div>

                  <div className="mt-7 inline-flex items-center gap-2 font-extrabold text-gold">
                    استعرض خدمة تشطيب الفلل
                    <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                  </div>
                </div>
              </div>
            </Link>

            {/* حاسبة السعر */}
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/20 bg-gradient-to-b from-[#14182a] to-[#090c17] p-6 shadow-2xl lg:col-span-5 sm:p-8">
              <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-gold/15 blur-3xl" />

              <div className="relative">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-sm font-bold text-gold">ابدأ من الميزانية</span>
                    <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                      اعرف نطاق تكلفة التشطيب قبل المعاينة
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-black shadow-[0_0_30px_rgba(245,170,0,0.25)]">
                    <Calculator className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-4 leading-7 text-white/85">
                  اختر مستوى التشطيب ثم أدخل إجمالي مسطحات البناء في الحاسبة.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    ["commercial", "تجاري"],
                    ["standard", "قياسي"],
                    ["luxury", "فاخر"],
                  ].map(([level, label]) => (
                    <Link key={level} to={`/villa-construction-cost-calculator-riyadh/?service=finishing&level=${level}#calc`}
                      className="rounded-xl border border-gold/50 bg-gold/10 px-1 py-3 text-center font-bold text-gold hover:bg-gold hover:text-black"
                      aria-label={`احسب تكلفة تشطيب ${label}`}>
                      {label}
                      <ArrowLeft className="mx-auto mt-1 h-4 w-4" aria-hidden="true" />
                    </Link>
                  ))}
                </div>

                <Button
                  asChild
                  size="lg"
                  className="mt-7 w-full bg-gold font-extrabold text-black hover:bg-gold/90"
                >
                  <Link to="/villa-finishing-price-riyadh/#boq">
                    احسب تكلفة بنود محددة
                    <ArrowLeft className="mr-2 h-5 w-5" />
                  </Link>
                </Button>

                <button
                  type="button"
                  onClick={requestVisit}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-white/80 transition hover:border-gold/40 hover:text-gold"
                >
                  <Phone className="h-4 w-4" />
                  استفسار وتسعير مباشر عبر واتساب
                </button>
              </div>
            </div>
          </div>

          {/* الخدمات الداعمة */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[SERVICES[7], SERVICES[0], SERVICES[3], SERVICES[4], SERVICES[5]].map((service) => (
              <Link
                key={service.href}
                to={service.href}
                className="group relative min-h-[215px] sm:min-h-[275px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.04]"
              >
                <img
                  src={service.image}
                  alt={`${service.title} في الرياض - بنيان الهرم للمقاولات`}
                  className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-80"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070b16] via-[#070b16]/75 to-[#070b16]/35" />

                <div className="relative flex min-h-[215px] sm:min-h-[275px] flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border border-white/10 bg-black/25 px-3 py-1 text-xs font-bold text-white/85 backdrop-blur-sm">
                      {service.tag}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-gold backdrop-blur-md transition group-hover:bg-gold group-hover:text-black">
                      <service.icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-auto">
                    <h3 className="text-xl font-extrabold">{service.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-white/85">
                      {service.desc}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-gold">
                      تفاصيل الخدمة
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* التغطية المحلية وروابط التحويل */}
          <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
            <Link
              to={SERVICES[6].href}
              className="group flex flex-col justify-between gap-5 rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-5 transition hover:border-gold/35 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gold">نخدم أحياء الرياض</p>
                  <h3 className="mt-1 text-xl font-extrabold">مقاول حي الملقا وما حوله</h3>
                  <p className="mt-2 text-sm leading-6 text-white/80">
                    معاينة وتنفيذ منظم للمشاريع السكنية والتجارية ضمن نطاق عملنا
                    داخل الرياض.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 font-extrabold text-gold">
                صفحة الملقا
                <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              </span>
            </Link>

            <div className="flex flex-col justify-center rounded-[1.75rem] border border-gold/20 bg-gold p-5 text-black sm:p-6">
              <p className="text-sm font-bold opacity-70">شاهد قبل أن تقرر</p>
              <h3 className="mt-1 text-xl font-extrabold">مشاريع حقيقية داخل الرياض</h3>
              <p className="mt-2 text-sm leading-6 opacity-70">
                استعرض الصور ومواقع المشاريع ثم تواصل معنا لمناقشة مشروعك.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Link
                  to="/projects-in-riyadh"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-extrabold text-white transition hover:bg-black/85"
                >
                  <MapPin className="h-4 w-4" />
                  خريطة المشاريع
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-black/20 px-4 py-3 text-sm font-extrabold transition hover:bg-black/10"
                >
                  معرض الأعمال
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* المعرض */}
      <section id="projects" className="px-3 py-10 sm:px-6 sm:py-16 bg-gray-50">
        <div className="container-custom px-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="inline-block bg-gold/10 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold mb-3">
                معرض الأعمال
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                عظم وتشطيب <span className="text-amber-800">ومشاريع ترفيهية</span>
              </h2>
              <p className="mt-2 text-gray-600">
                اختر التصنيف وشاهد نماذج حقيقية من أعمالنا.
              </p>
            </div>

<div className="hidden sm:flex items-center gap-3">
  <Button
    asChild
    className="bg-gold hover:bg-gold/90 text-black font-bold"
  >
    <Link to="/projects">عرض جميع الصور</Link>
  </Button>

  <Button
    asChild
    variant="outline"
    className="border-black/10 bg-white text-gray-900 font-bold hover:bg-black hover:text-white"
  >
    <Link to="/projects-in-riyadh">خريطة المشاريع</Link>
  </Button>
</div>
          </div>

          <GalleryTabs />

<div className="mt-6 sm:hidden grid gap-3">
  <Button
    asChild
    className="bg-gold hover:bg-gold/90 text-black font-bold w-full"
  >
    <Link to="/projects">عرض جميع الصور</Link>
  </Button>

  <Button
    asChild
    variant="outline"
    className="border-black/10 bg-white text-gray-900 font-bold w-full hover:bg-black hover:text-white"
  >
    <Link to="/projects-in-riyadh">خريطة المشاريع</Link>
  </Button>
</div>
        </div>
      </section>

      {/* لماذا نحن */}
      <section id="why-us" className="px-3 py-10 sm:px-6 sm:py-16 bg-white">
        <div className="container-custom px-4">
          <div className="text-center mb-10">
            <span className="inline-block bg-gold/10 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              لماذا نحن؟
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              أسباب اختيار <span className="text-amber-800">بنيان الهرم</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              { text: "إشراف هندسي مباشر ومتابعة ميدانية", href: "/#team" },
              { text: "عقود واضحة وبنود مفهومة" },
              {
                text: "جدول زمني وخطة تنفيذ قابلة للمتابعة",
                href: "/project-tracking-system-riyadh",
              },
              { text: "جودة مواد ومواصفات محددة", href: "/#services" },
              { text: "تسليم مفتاح حسب الاتفاق", href: "/villa-finishing-riyadh" },
              { text: "التزام بالتواصل والشفافية مع العميل", href: "/#contact" },
              {
                text: "نظام متابعة مشاريع إلكتروني خاص",
                href: "/project-tracking-system-riyadh",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-gray-50 rounded-2xl p-5 shadow-sm border border-black/5"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-gold mt-0.5" />

                  {item.href ? (
                    <Link
                      to={item.href}
                      className="text-gray-900 font-semibold hover:underline"
                      aria-label={item.text}
                    >
                      {item.text}
                    </Link>
                  ) : (
                    <div className="text-gray-900 font-semibold">{item.text}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* فريق العمل */}
      <Suspense fallback={null}><Team /></Suspense>

      {/* الشهادات */}
      <Suspense fallback={null}><Certificates /></Suspense>

      {/* الشركاء */}
      <Suspense fallback={null}><Partners /></Suspense>

      {/* FAQ (ظاهر) — مربوط بالـ Schema */}
      <section id="faq" className="px-3 py-10 sm:px-6 sm:py-16 bg-white">
        <div className="container-custom px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 text-center">
              أسئلة شائعة عن{" "}
              <span className="text-amber-800">شركة مقاولات بالرياض</span>
            </h2>

            <div className="mt-8 grid md:grid-cols-2 gap-6">
              {FAQ_ITEMS.map((x, i) => (
                <div
                  key={i}
                  className="bg-gray-50 rounded-2xl p-6 shadow-sm border border-black/5"
                >
                  <div className="text-gray-900 font-extrabold">{x.q}</div>
                  <div className="mt-2 text-gray-700 leading-relaxed">{x.a}</div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Button
                onClick={requestVisit}
                className="bg-gold hover:bg-gold/90 text-black font-bold px-8"
              >
                اطلب معاينة الآن
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA ختامي */}
      <section id="final-cta" className="px-3 py-10 sm:px-6 sm:py-16 bg-white">
        <div className="container-custom px-4">
          <div className="rounded-3xl bg-black text-white p-8 sm:p-12 text-center shadow-sm">
            <h2 className="text-2xl sm:text-4xl font-extrabold">
              جاهز تبدأ <span className="text-gold">مشروعك؟</span>
            </h2>

<div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
  <Button
    asChild
    size="lg"
    className="bg-gold hover:bg-gold/90 text-black font-bold w-full sm:w-auto"
  >
    <Link to="/villa-finishing-price-riyadh">
      احسب التكلفة
    </Link>
  </Button>

  <Button
    asChild
    size="lg"
    variant="outline"
    className="text-white bg-transparent hover:bg-white/10 w-full sm:w-auto"
  >
    <Link to="/building-and-finishing-prices-riyadh">
      دليل الأسعار
    </Link>
  </Button>

  <Button
    onClick={requestVisit}
    size="lg"
    variant="outline"
    className="text-white bg-transparent hover:bg-white/10 w-full sm:w-auto"
  >
    اطلب معاينة
  </Button>
</div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <Suspense fallback={null}><Contact /></Suspense>

      {/* SEO نص بسيط */}
      <section id="seo" className="px-3 py-10 sm:px-6 sm:py-16 bg-white">
        <div className="container-custom px-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            شركة مقاولات بالرياض – <span className="text-amber-800">بنيان الهرم</span>
          </h2>

          <div className="mt-4 text-gray-700 leading-relaxed text-sm sm:text-base space-y-4 max-w-5xl">
            <p>
              تبحث عن شركة مقاولات بالرياض تجمع بين التنظيم وجودة التنفيذ ووضوح
              التعامل؟ في بنيان الهرم للمقاولات نعتمد منهجية عمل تبدأ بفهم احتياج
              العميل، ثم وضع خطة تنفيذ وجدول زمني، مع إشراف ومتابعة لضمان جودة
              الأعمال وتسليم مرتب.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}