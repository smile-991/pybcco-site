import ProjectQuote from "@/components/ProjectQuote";
import { trackQuoteClick } from "@/lib/projectQuote";
import { useMemo, useState } from "react";
import SeoHead from "@/components/SeoHead";
import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowUpLeft, Building2, Calculator, Check, ChevronDown,
  CircleCheckBig, ClipboardCheck, HardHat, MapPin, MessageCircle,
  MonitorSmartphone, Paintbrush2, Phone, Play, Sparkles, WalletCards, X,
} from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogClose, DialogTitle } from "@/components/ui/dialog";

const SITE = "https://pybcco.com";
const MAPS_PROFILE = "https://maps.app.goo.gl/mQSMdPr2px1becUp8";
const BUILD_CALCULATOR = "/villa-construction-cost-calculator-riyadh/";

const FAQS = [
  {
    q: "ما المطلوب لتسعير بناء فيلا في الرياض؟",
    a: "أرسل اسم الحي ومساحة الأرض وعدد الأدوار، وحدد إن كنت تريد العظم فقط أو تسليم المفتاح. إذا توفرت المخططات المعمارية والإنشائية أو جدول الكميات فأرفقها في محادثة واتساب.",
  },
  {
    q: "هل تقدمون معاينة مجانية داخل الرياض؟",
    a: "نعم، نرتّب زيارة ومعاينة ميدانية حسب موقع المشروع ونطاق العمل، ثم نقدّم عرض سعر واضح ومفصّل حسب الحالة الفعلية للمشروع.",
  },
  {
    q: "كيف تتابعون جودة التنفيذ في الموقع؟",
    a: "يراجع فريق الإشراف المواد والأعمال المنفذة مقابل المخططات والمواصفات، ويتابع الملاحظات عند استلام كل مرحلة.",
  },
  {
    q: "هل تقدمون تسليم مفتاح؟",
    a: "نعم، ننفذ مشاريع تسليم مفتاح من إدارة المشروع إلى التشطيب النهائي، ويمكن الاتفاق على توريد المواد أو تنفيذ الأعمال فقط حسب رغبة العميل.",
  },
  {
    q: "كم مدة تنفيذ مشاريع المقاولات والتشطيب؟",
    a: "تختلف المدة حسب حجم المشروع ونوع الأعمال وحالة الموقع. بعد المعاينة نضع جدولًا زمنيًا واضحًا بمراحل التنفيذ والاستلام.",
  },
  {
    q: "ما الخدمات الأساسية التي تقدمها شركة بنيان الهرم في الرياض؟",
    a: "نقدم تشطيب فلل وشقق، ترميم وتجديد، بناء عظم، صيانة، أعمال كهرباء وسباكة، وإدارة مشاريع مع إشراف هندسي وجودة تنفيذ.",
  },
  {
    q: "هل الأسعار تشمل المواد والعمالة؟",
    a: "حسب نوع العرض، سواء كان مقطوعية شاملة أو بنودًا تفصيلية. نوضح ذلك صراحة داخل عرض السعر بعد المعاينة.",
  },
  {
    q: "هل تقدمون عرض سعر تفصيلي قبل التنفيذ؟",
    a: "نعم، بعد المعاينة وتحديد نطاق العمل نقدّم عرض سعر واضح يشرح البنود وطبيعة التنفيذ وما إذا كان شاملًا أو بنظام بنود.",
  },
  {
    q: "هل تعملون في جميع أحياء الرياض؟",
    a: "نخدم مشاريع داخل مدينة الرياض في عدة أحياء ومناطق، ويتم ترتيب المعاينة حسب موقع المشروع ونوع الأعمال المطلوبة.",
  },
];

type ServiceKey = "structure" | "finishing" | "renovation" | "commercial";

const SERVICES: Array<{
  key: ServiceKey;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  href: string;
  cta: string;
  Icon: typeof HardHat;
  bullets: string[];
}> = [
  {
    key: "structure",
    eyebrow: "من الأرض إلى الهيكل",
    title: "بناء العظم",
    description:
      "تنفيذ الهيكل الإنشائي وفق المخططات والمواصفات، مع متابعة هندسية للمراحل الأساسية وجودة واضحة قبل الانتقال للتشطيب.",
    image: "/projects/concrete/concrete-12.webp",
    href: "/villa-bone-construction-riyadh/",
    cta: "استعرض خدمة بناء العظم",
    Icon: HardHat,
    bullets: ["متابعة هندسية", "تنفيذ حسب المخططات", "ضبط مراحل الاستلام"],
  },
  {
    key: "finishing",
    eyebrow: "من العظم إلى الجاهزية",
    title: "تشطيب الفلل والشقق",
    description:
      "أعمال تأسيس وتشطيبات نهائية بمواد مختارة وإدارة دقيقة للتنفيذ، من الكهرباء والسباكة حتى الأرضيات والدهانات والأبواب.",
    image: "/projects/finishing/finishing-14.webp",
    href: "/villa-finishing-riyadh/",
    cta: "استعرض خدمة التشطيب",
    Icon: Paintbrush2,
    bullets: ["كهرباء وسباكة", "جبس ودهانات", "أرضيات وأبواب"],
  },
  {
    key: "renovation",
    eyebrow: "تجديد يعيد قيمة المكان",
    title: "ترميم المنازل",
    description:
      "نعاين التشققات والرطوبة والتمديدات ثم نحدد أعمال الإصلاح المطلوبة قبل تركيب الأرضيات وتجديد الدهانات والمطابخ والحمامات.",
    image: "/casestudy/b4.webp",
    href: "/villa-renovation-riyadh/",
    cta: "استعرض خدمة الترميم",
    Icon: Sparkles,
    bullets: ["فحص الحالة", "معالجة العيوب", "إعادة تأهيل وتشطيب"],
  },
  {
    key: "commercial",
    eyebrow: "تنفيذ للأعمال التجارية",
    title: "المشاريع التجارية",
    description:
      "ننسق أعمال الأرضيات والإنارة والواجهات مع احتياجات التشغيل. شاهد مراحل تجهيز الجلسات الخارجية لأحد المطاعم في حي المربع.",
    image:
      "/projects/restaurant-outdoor/18-restaurant-outdoor-space-after-finishing-riyadh.webp",
    href: "/case-study-restaurant-outdoor-riyadh/",
    cta: "شاهد مشروع المطعم",
    Icon: Building2,
    bullets: ["إدارة متكاملة", "تنسيق البنود", "تسليم جاهز للتشغيل"],
  },
];

const WORK_STEPS = [
  {
    number: "01",
    title: "نراجع المخططات ونحدد الحاجة إلى زيارة",
    label: "تواصل ومعاينة",
    text: "نستقبل تفاصيل المشروع ونرتب زيارة ميدانية لفهم الموقع والحالة الفعلية ونطاق الأعمال المطلوبة.",
    image: "/images/timeline/villa-stage-01.webp",
    Icon: MessageCircle,
  },
  {
    number: "02",
    title: "نحدد الأعمال والمواد المطلوبة",
    label: "تحديد البنود",
    text: "نحدد مواصفات المواد، ومن يشتريها، والبنود المشمولة في العقد وأي أعمال تُسعّر على حدة.",
    image: "/images/timeline/villa-stage-02.webp",
    Icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "نفصّل الأسعار والدفعات",
    label: "عرض سعر واضح",
    text: "نوضح تكلفة البنود وطريقة التنفيذ والمدة المتوقعة ومواعيد الدفعات المرتبطة بمراحل العمل.",
    image: "/images/timeline/villa-stage-03.webp",
    Icon: WalletCards,
  },
  {
    number: "04",
    title: "ننفذ ونوثق",
    label: "تنفيذ ومتابعة",
    text: "تبدأ الأعمال مع إشراف هندسي ومتابعة جودة، وتحديثات تساعد العميل على فهم ما تم وما بقي.",
    image: "/images/timeline/villa-stage-04.webp",
    Icon: HardHat,
  },
  {
    number: "05",
    title: "نراجع الملاحظات ونسلّم الموقع",
    label: "فحص وتسليم",
    text: "نعاين معك الأعمال المنجزة ونحصر الملاحظات، ثم نراجع ما تم إصلاحه قبل الاستلام النهائي.",
    image: "/images/timeline/villa-stage-06.webp",
    Icon: CircleCheckBig,
  },
];

const RELATED_PAGES = [
  ["/villa-finishing-riyadh/", "تشطيب الفلل"],
  ["/apartment-finishing-riyadh/", "تشطيب الشقق"],
  ["/villa-bone-construction-riyadh/", "بناء العظم"],
  ["/villa-renovation-riyadh/", "ترميم الفلل"],
  ["/bathroom-renovation-riyadh/", "ترميم الحمامات"],
  ["/home-renovation-company-riyadh/", "ترميم المنازل"],
  ["/villa-finishing-price-riyadh/", "حساب تكلفة التشطيب حسب البنود"],
  ["/contractor-almalqa-riyadh/", "مقاولات حي الملقا"],
  ["/case-study-restaurant-outdoor-riyadh/", "تجهيز مطعم في حي المربع"],
];

export default function ConstructionCompanyRiyadh() {
  const title =
    "مقاول بناء فلل بالرياض | عظم وتسليم مفتاح | بنيان الهرم";
  const description =
    "أرسل مخطط الفيلا أو جدول الكميات إلى بنيان الهرم لطلب عرض سعر لبناء العظم أو تسليم المفتاح في الرياض. شاهد مراحل التنفيذ ومشاريعنا في أحياء الرياض.";
  const canonical = `${SITE}/construction-company-riyadh/`;
  const ogImage = `${SITE}/projects/concrete/concrete-1.webp`;

  const [activeService, setActiveService] = useState<ServiceKey>("structure");
  const [activeStep, setActiveStep] = useState(0);
  const [comparePosition, setComparePosition] = useState(54);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeServiceData =
    SERVICES.find((service) => service.key === activeService) ?? SERVICES[0];
  const activeWorkStep = WORK_STEPS[activeStep];

  const jsonLd = useMemo(() => {
    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((x) => ({
        "@type": "Question",
        name: x.q,
        acceptedAnswer: { "@type": "Answer", text: x.a },
      })),
    };

    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "شركة مقاولات بالرياض",
      alternateName: [
        "مقاول بالرياض",
        "شركة تشطيب بالرياض",
        "شركة ترميم بالرياض",
        "مقاول بناء عظم بالرياض",
        "شركة تسليم مفتاح بالرياض",
      ],
      description:
        "شركة مقاولات بالرياض تقدم تنفيذ العظم، تشطيب فلل وشقق، ترميم وتجديد، وتسليم مفتاح مع إشراف هندسي ونظام متابعة للمشروع.",
      serviceType: "Construction / Finishing / Renovation",
      url: canonical,
      areaServed: {
        "@type": "City",
        name: "Riyadh",
        alternateName: "الرياض",
      },
      provider: {
        "@type": "Organization",
        name: "PYBCCO – بنيان الهرم للمقاولات",
        url: SITE,
        image: ogImage,
        telephone: "+966550604837",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "خدمات المقاولات في الرياض",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "تشطيب فلل وشقق بالرياض",
            },
          },
          {
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: "بناء عظم بالرياض" },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "ترميم وتجديد فلل ومنازل بالرياض",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "تسليم مفتاح وإدارة مشاريع",
            },
          },
        ],
      },
    };

    const webpageSchema = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      url: canonical,
      description,
      inLanguage: "ar-SA",
      primaryImageOfPage: { "@type": "ImageObject", url: ogImage },
      about: { "@type": "Service", name: "شركة مقاولات بالرياض" },
    };

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE },
        {
          "@type": "ListItem",
          position: 2,
          name: "شركة مقاولات بالرياض",
          item: canonical,
        },
      ],
    };

    const videoSchema = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: "تشطيب وترميم فيلا سكنية في الرياض",
      description:
        "فيديو يوضح تنفيذ أعمال تشطيب وترميم فيلا سكنية في الرياض بواسطة شركة بنيان الهرم للمقاولات.",
      thumbnailUrl: [`${SITE}/video-covers/villa-renovation-yasmin.webp`],
      uploadDate: "2026-03-14T12:00:00+03:00",
      url: `${SITE}/videos/villa-renovation-yasmin/`,
      embedUrl: "https://www.youtube.com/embed/qaKZukA1534",
      publisher: {
        "@type": "Organization",
        name: "PYBCCO – بنيان الهرم للمقاولات",
        logo: { "@type": "ImageObject", url: `${SITE}/logo.webp` },
      },
    };

    return [
      webpageSchema,
      serviceSchema,
      faqSchema,
      breadcrumbSchema,
      videoSchema,
    ];
  }, [canonical, description, title, ogImage]);

  const WA_NUMBER = "966550604837";
  const waPrefill = (text: string) =>
    `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  const track = (eventName: string) => {
    const w = window as Window & { gtag?: (type: string, name: string) => void };
    if (typeof w.gtag === "function") w.gtag("event", eventName);
  };

  return (
    <main
      className="min-h-screen overflow-hidden bg-[#07090d] text-white selection:bg-gold selection:text-black"
      dir="rtl"
    >
      <SeoHead
        title={title}
        description={description}
        canonical={canonical}
        ogImage={ogImage}
        ogImageAlt="أعمال خرسانية لفلل سكنية في حي العارض بالرياض"
        ogType="website"
        twitterCard="summary_large_image"
        jsonLd={jsonLd}
      />

      <section className="bg-gradient-to-bl from-[#28251e] via-[#11141a] to-[#07090d]">
        <div className="container-custom grid items-center gap-6 px-4 pb-9 pt-24 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:pb-16 lg:pt-32">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-gold">
              <HardHat size={19} aria-hidden /> بنيان الهرم للمقاولات
            </p>
            <h1 className="mt-4 text-[7vw] font-black !leading-[1.5] sm:text-4xl lg:text-[clamp(2rem,3.15vw,2.625rem)]">
              شركة مقاولات بالرياض
              <span className="block text-gold">بناء فلل عظم وتسليم مفتاح</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-8 text-white/90 sm:text-lg sm:leading-9">
              أرسل مخطط الفيلا أو جدول الكميات. نراجع معك أعمال الهيكل والتشطيب،
              ونحدّد المواد التي يشملها السعر ومراحل الاستلام.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-extrabold sm:text-base">
              <a href="#project-quote" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-black hover:bg-gold-400">
                اطلب عرض سعر للتنفيذ <ArrowLeft size={17} aria-hidden />
              </a>
              <Link
                to={BUILD_CALCULATOR}
                onClick={() => track("open_calculator_from_construction_hero")}
                className="inline-flex min-h-12 items-center gap-2 text-white underline decoration-gold underline-offset-4 hover:text-gold"
              >
                <Calculator size={16} aria-hidden /> حاسبة تكلفة البناء
              </Link>
            </div>
          </div>

          <figure className="overflow-hidden rounded-2xl border border-white/15 bg-black/40">
            <img
              src="/projects/concrete/concrete-1.webp"
              alt="تجهيزات الأساسات الخرسانية لفلل سكنية في حي العارض بالرياض"
              width={1600} height={747} fetchPriority="high"
              className="aspect-[16/8] w-full object-cover lg:aspect-[16/10]"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-x-4 px-4 py-2 text-sm">
              <span className="inline-flex min-h-9 items-center gap-2 font-bold">
                <MapPin size={17} className="text-gold" aria-hidden /> عظم فلل سكنية في حي العارض
              </span>
              <Link to="/projects-in-riyadh/" className="inline-flex min-h-11 items-center gap-2 font-bold text-gold hover:underline">
                خريطة المشاريع <ArrowLeft size={16} aria-hidden />
              </Link>
            </figcaption>
          </figure>
          <div className="flex flex-wrap items-center gap-x-6 border-t border-white/20 pt-3 text-sm font-bold text-white/90 lg:col-span-2">
            <a href="#villa-project" className="inline-flex min-h-11 items-center gap-2 hover:text-gold">
              <Paintbrush2 size={17} className="text-gold" aria-hidden /> صور تجديد فيلا بالرياض
            </a>
            <a href={MAPS_PROFILE} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-gold">
              تقييمات العملاء على خرائط Google <ArrowUpLeft size={17} className="text-gold" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <ProjectQuote />

      <section id="villa-project" className="scroll-mt-16 bg-[#101319]">
        <div className="container-custom grid items-center gap-7 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:py-16">
          <div>
            <p className="text-sm font-bold text-gold">من مشاريعنا السكنية في الرياض</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-relaxed sm:text-4xl">تجديد صالة فيلا</h2>
            <p className="mt-4 max-w-lg leading-8 text-white/85">
              قارن شكل الجدار وقت التجهيز مع توزيع الإضاءة والرفوف بعد التشطيب.
              يمكنك أيضًا مشاهدة مراحل الهدم والتأسيس وتجهيز الواجهة في دراسة المشروع.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link to="/case-study-villa-renovation-riyadh/" className="inline-flex min-h-11 items-center gap-2 font-extrabold text-gold hover:underline">
                صور مراحل التنفيذ <ArrowLeft size={18} aria-hidden />
              </Link>
              <Dialog>
                <DialogTrigger className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:text-gold">
                  <Play size={17} aria-hidden /> فيديو ترميم فيلا في الياسمين
                </DialogTrigger>
                <DialogContent dir="rtl" showCloseButton={false} aria-describedby={undefined}
                  className="max-h-[92dvh] w-[calc(100%-1.5rem)] grid-rows-[auto_minmax(0,1fr)] gap-2 overflow-hidden border-stone-700 bg-black p-3 text-white sm:max-w-3xl">
                  <div className="flex items-center justify-between gap-3">
                    <DialogTitle className="text-base leading-6">ترميم فيلا سكنية في حي الياسمين</DialogTitle>
                    <DialogClose aria-label="إغلاق الفيديو" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15">
                      <X size={19} aria-hidden />
                    </DialogClose>
                  </div>
                  <iframe
                    className="h-[min(64dvh,35rem)] max-h-full w-full rounded-lg"
                    src="https://www.youtube.com/embed/qaKZukA1534?autoplay=1"
                    title="تشطيب وترميم فيلا سكنية في الرياض"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <figure className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black focus-within:ring-2 focus-within:ring-gold">
              <img src="/casestudy/b3.webp" alt="تجهيز جدار الصالة خلال أعمال الترميم" width={1280} height={720}
                className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - comparePosition}% 0 0)` }}>
                <img src="/casestudy/b6.webp" alt="الصالة بعد التشطيب مع رفوف جانبية وإضاءة مخفية" width={1000} height={769}
                  className="h-full w-full object-cover" loading="lazy" />
              </div>
              <span className="absolute right-3 top-3 rounded-lg bg-black/85 px-3 py-1.5 text-xs font-bold">أثناء التجهيز</span>
              <span className="absolute left-3 top-3 rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-black">بعد التشطيب</span>
              <div aria-hidden className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${comparePosition}%` }}>
                <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-black text-2xl text-gold">↔</span>
              </div>
              <input type="range" min="10" max="90" dir="ltr" aria-label="مقارنة المشروع قبل وبعد"
                value={comparePosition} onChange={event => setComparePosition(Number(event.target.value))}
                className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
            </div>
            <figcaption className="mt-3 text-center text-sm text-white/80">حرّك الفاصل لمقارنة مرحلتي التنفيذ.</figcaption>
          </figure>
        </div>
      </section>

      <section id="services-experience" className="scroll-mt-16 bg-white text-stone-950">
        <div className="container-custom px-4 py-10 sm:px-8 lg:py-16">
          <h2 className="text-2xl font-extrabold leading-relaxed sm:text-4xl">ما الأعمال التي تحتاجها؟</h2>
          <div className="mt-6 grid gap-2 sm:gap-4 lg:grid-cols-[.8fr_1.2fr]">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {SERVICES.map(service => (
                <button key={service.key} type="button" aria-pressed={activeService === service.key}
                  aria-controls="service-detail" onClick={() => setActiveService(service.key)}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-3 text-right text-sm font-bold sm:px-4 sm:text-base lg:gap-4 lg:py-5 ${activeService === service.key ? "border-gold bg-gold text-black" : "border-stone-300 bg-white hover:border-amber-700"}`}>
                  <service.Icon size={20} className="shrink-0" aria-hidden />
                  {service.title}
                </button>
              ))}
            </div>
            <div id="service-detail" aria-live="polite" className="relative isolate overflow-hidden rounded-2xl bg-stone-900 text-white">
              <img src={activeServiceData.image} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/85 to-black/15" />
              <div className="px-5 pb-4 pt-24 sm:px-8 sm:pb-6 sm:pt-32">
                <h3 className="text-lg font-bold text-gold">{activeServiceData.eyebrow}</h3>
                <p className="mt-2 leading-8">{activeServiceData.description}</p>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  {activeServiceData.bullets.map(bullet => (
                    <li key={bullet} className="inline-flex items-center gap-1.5">
                      <Check size={16} className="text-gold" aria-hidden />{bullet}
                    </li>
                  ))}
                </ul>
                <Link to={activeServiceData.href} className="mt-4 inline-flex min-h-11 items-center gap-2 font-extrabold text-gold hover:underline">
                  {activeServiceData.cta} <ArrowLeft size={17} aria-hidden />
                </Link>
              </div>
            </div>
          </div>
          <nav aria-label="خدمات ومشاريع أخرى" className="mt-6 flex flex-wrap gap-x-5 gap-y-1">
            {RELATED_PAGES.map(([to, label]) => (
              <Link key={to} to={to} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-stone-900 hover:underline">
                {label} <ArrowLeft size={15} className="text-amber-800" aria-hidden />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-[#f7f5ef] text-stone-950">
        <div className="container-custom grid items-center gap-6 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:py-16">
          <div>
            <h2 className="mb-5 text-2xl font-extrabold leading-relaxed sm:text-4xl">من المعاينة إلى التسليم</h2>
            <div className="divide-y divide-stone-300">
              {WORK_STEPS.map((step, index) => (
                <button key={step.number} type="button" aria-pressed={activeStep === index}
                  aria-controls="step-detail" onClick={() => setActiveStep(index)}
                  className={`flex min-h-14 w-full items-center gap-3 px-2 py-2 text-right text-sm sm:text-base ${activeStep === index ? "bg-gold font-extrabold" : "font-bold hover:bg-white"}`}>
                  <step.Icon size={19} className="shrink-0" aria-hidden />
                  <span className="text-sm tabular-nums">{step.number}</span>
                  <span className="flex-1">{step.label}</span>
                  <ArrowLeft size={17} aria-hidden />
                </button>
              ))}
            </div>
          </div>
          <div id="step-detail" aria-live="polite" className="overflow-hidden rounded-2xl bg-white">
            <img src={activeWorkStep.image} alt="" loading="lazy" className="h-36 w-full object-cover sm:h-60" />
            <div className="p-5 sm:p-6">
              <h3 className="text-xl font-extrabold leading-relaxed">{activeWorkStep.title}</h3>
              <p className="mt-2 leading-8 text-stone-700">{activeWorkStep.text}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-950 p-5 text-white lg:col-span-2 sm:p-7">
            <div className="max-w-2xl">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <MonitorSmartphone size={22} className="shrink-0 text-gold" aria-hidden /> متابعة المشروع من الجوال
              </h3>
              <p className="mt-2 leading-8 text-white/85">
                راجع صور الأعمال ونسبة الإنجاز والدفعات والمستندات في حسابك ببوابة العملاء.
              </p>
            </div>
            <Link to="/project-tracking-system-riyadh/" className="inline-flex min-h-11 items-center gap-2 font-bold text-gold hover:underline">
              استكشف بوابة العملاء <ArrowLeft size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white text-stone-950">
        <div className="container-custom grid items-start gap-5 px-4 py-10 sm:px-8 lg:grid-cols-[.7fr_1.3fr] lg:gap-10 lg:py-16">
          <div>
            <h2 className="text-2xl font-extrabold leading-relaxed sm:text-4xl">أسئلة قبل التعاقد</h2>
            <div className="mt-4 flex flex-wrap gap-x-6 lg:flex-col lg:items-start">
              <Link to="/projects/" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-amber-900 hover:underline">
                معرض الأعمال <ArrowLeft size={16} aria-hidden />
              </Link>
              <Link to="/engineering-insights/how-to-choose-construction-company-riyadh/" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-amber-900 hover:underline">
                كيف تختار شركة المقاولات؟ <ArrowLeft size={16} aria-hidden />
              </Link>
              <a href="tel:+966550604837" onClick={() => {
                track("call_from_construction_bottom");
                trackQuoteClick("construction", "phone");
              }} className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
                <Phone size={17} aria-hidden /> <bdi dir="ltr">055 060 4837</bdi>
              </a>
            </div>
          </div>
          <div className="divide-y divide-stone-200">
            {FAQS.map((faq, index) => (
              <div key={faq.q}>
                <h3>
                  <button type="button" aria-expanded={index === openFaq} aria-controls={`answer-${index}`}
                    onClick={() => setOpenFaq(index === openFaq ? null : index)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-right font-bold leading-7">
                    {faq.q}
                    <ChevronDown size={20} aria-hidden className={`shrink-0 ${index === openFaq ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <p id={`answer-${index}`} hidden={index !== openFaq} className="pb-4 leading-8 text-stone-700">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-custom flex flex-wrap items-center justify-between gap-5 px-4 py-10 sm:px-8 lg:py-14">
        <div>
          <h2 className="text-2xl font-extrabold leading-relaxed">هل لديك مخطط أو جدول كميات؟</h2>
          <p className="mt-2 leading-8 text-white/85">اذكر الحي ومساحة المشروع وأرفق المخطط في محادثة واتساب.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href={waPrefill("السلام عليكم، أرغب في تسعير تنفيذ مشروع في الرياض. ما المخططات المطلوبة لمراجعة الكميات؟")}
            target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-4 font-extrabold text-black hover:bg-gold-400"
            onClick={() => {
              track("whatsapp_click_construction_bottom");
              trackQuoteClick("construction", "whatsapp");
            }}>
            <MessageCircle size={19} aria-hidden /> أرسل المخطط عبر واتساب
          </a>
          <Link to={BUILD_CALCULATOR} onClick={() => track("open_calculator_from_construction_bottom")}
            className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
            <Calculator size={17} aria-hidden /> احسب التكلفة
          </Link>
        </div>
      </section>
    </main>
  );
}
