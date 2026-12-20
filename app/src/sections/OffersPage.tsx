import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, BadgePercent, Calculator, ChevronLeft, MapPin, MessageCircle } from "lucide-react";
import ProjectQuote from "@/components/ProjectQuote";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { useCampaignActive } from "@/hooks/useCampaignActive";
import { campaignEnd, campaignLabel, campaignStart, campaignTerms } from "@/lib/campaign";
import { phone } from "@/lib/projectQuote";

const SITE_URL = "https://pybcco.com";
const OFFERS_URL = `${SITE_URL}/offers/`;
const IMAGE = "/images/construction-offers.webp";
const TITLE = "عروض أسعار البناء والتشطيب والترميم بالرياض | بنيان الهرم";
const DESCRIPTION =
  "اطلب عرض سعر لبناء فيلا أو تشطيب شقة أو ترميم منزل أو حمام في الرياض. اختر نوع المشروع وأرسل المقاسات والصور أو المخططات المتاحة عبر واتساب.";

const services = [
  {
    name: "بناء الفلل",
    href: "/construction-company-riyadh",
    image: "/projects/concrete/concrete-1.webp",
    district: "العارض",
    alt: "تأسيس الهيكل الخرساني لفيلا سكنية",
    scope: "أرسل المخططات وحدّد إن كنت تريد تنفيذ العظم فقط أو البناء حتى تسليم المفتاح.",
  },
  {
    name: "ترميم الحمامات",
    href: "/bathroom-renovation-riyadh",
    image: "/projects/toaiq/toaiq-bathroom-renovation-06.webp",
    district: "طويق",
    alt: "مغسلة ورفوف مضاءة بعد تجديد الحمام",
    scope: "أرسل المقاسات وصورة للحمام، واذكر إن كنت تريد تغيير مواقع المغسلة أو الدش أو المرحاض.",
  },
  {
    name: "تشطيب الفلل والشقق",
    href: "/villa-finishing-riyadh",
    image: "/projects/finishing/finishing-14.webp",
    district: "الياسمين",
    alt: "تشطيب مجلس بإضاءة مخفية",
    scope: "اذكر المساحة والمرحلة التي وصل إليها العمل، وما إذا كنت ستشتري البلاط والأدوات الصحية بنفسك.",
  },
  {
    name: "ترميم المنازل",
    href: "/home-renovation-company-riyadh",
    image: "/projects/al-malqa/villa-renovation-design-al-malqa-riyadh-01.webp",
    district: "الملقا",
    alt: "مراحل تجديد واجهة فيلا سكنية",
    scope: "حدّد الغرف المطلوب تجديدها، وأرفق صورًا للأجزاء المتضررة واذكر إن كان المنزل مسكونًا.",
  },
];

const commonQuestions = [
  {
    id: "quotation-review",
    question: "هل يمكنكم مراجعة عرض سعر أو مخططات قبل التعاقد؟",
    answer:
      "أرسل المخططات أو جدول الكميات وحدّد البنود التي تريد مراجعتها، مثل توريد المواد وتركيبها ونقل المخلفات. نوضح لك نطاق المراجعة وأي رسوم قبل البدء.",
    message: "السلام عليكم، أرغب في مراجعة عرض سعر أو مخططات لمشروعي بالرياض. هل المراجعة المبدئية متاحة وما تكلفتها؟",
    action: "استفسر عن مراجعة البنود",
  },
  {
    id: "free-concept-design",
    question: "كيف أطلب تصورًا مبدئيًا للديكور؟",
    answer:
      "أرسل صورة أمامية للجدار مع العرض والارتفاع، واذكر الألوان والخامات التي تفضلها. نؤكد لك توفر التصور المبدئي وأي تكلفة قبل إعداده.",
    message: "السلام عليكم، هل يتوفر تصور مبدئي لجدار داخلي في الرياض؟ أرغب في معرفة التكلفة وسأرسل صورة الجدار ومقاساته.",
    action: "استفسر عن التصور المبدئي",
  },
];

const activeQuestions = [
  {
    id: "discount-conditions",
    question: "ما شروط الاستفادة من خصم التسجيل؟",
    answer: `${campaignLabel}. ${campaignTerms}`,
    message: "السلام عليكم، أرغب في التأكد من انطباق خصم التسجيل على مشروعي الجديد في الرياض.",
    action: "استفسر عن أهلية مشروعك",
  },
  ...commonQuestions,
];

const standardQuestions = [
  {
    id: "account-discount",
    question: "هل أحصل على خصم عند إنشاء حساب؟",
    answer:
      "تجد المزايا السارية في صفحة إنشاء الحساب. إذا كان لديك عرض سابق من بنيان الهرم، أرسل نسخة منه لنتحقق من شروطه وصلاحيته.",
    message: "السلام عليكم، لدي عرض سابق من بنيان الهرم وأرغب في التحقق من صلاحيته وشروطه. سأرسل نسخة منه.",
    action: "استفسر عن عرض سابق",
  },
  ...commonQuestions,
];

const pageSchema = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${OFFERS_URL}#webpage`,
    url: OFFERS_URL,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "ar-SA",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    primaryImageOfPage: { "@type": "ImageObject", url: `${SITE_URL}${IMAGE}` },
    breadcrumb: { "@id": `${OFFERS_URL}#breadcrumb` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${OFFERS_URL}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "العروض", item: OFFERS_URL },
    ],
  },
];

const offerSchema = {
  "@context": "https://schema.org",
  "@type": "Offer",
  "@id": `${OFFERS_URL}#account-discount`,
  url: `${OFFERS_URL}#account-discount`,
  name: campaignLabel,
  description: campaignTerms,
  validFrom: campaignStart,
  validThrough: campaignEnd,
  offeredBy: { "@id": `${SITE_URL}/#localbusiness` },
  itemOffered: {
    "@type": "Service",
    name: "تنفيذ مشاريع البناء والتشطيب والترميم",
    areaServed: { "@type": "City", name: "الرياض" },
  },
};

export default function OffersPage() {
  const active = useCampaignActive();
  const faqItems = active ? activeQuestions : standardQuestions;
  const jsonLd = [
    ...pageSchema,
    ...(active ? [offerSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${OFFERS_URL}#faq`,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];

  return (
    <main className="bg-white text-dark" dir="rtl">
      <SeoHead
        title={TITLE}
        description={DESCRIPTION}
        canonical={OFFERS_URL}
        ogImage={`${SITE_URL}${IMAGE}`}
        ogImageAlt="عروض أسعار البناء والتشطيب والترميم من بنيان الهرم للمقاولات"
        jsonLd={jsonLd}
      />

      <section id="current-offers" className="relative isolate overflow-hidden bg-dark px-5 pb-10 pt-24 text-white sm:px-8 md:pb-16 md:pt-28">
        <img
          src={IMAGE}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[32%_62%]"
          fetchPriority="high"
          width={2000}
          height={1330}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-black/95 via-black/75 to-black/55 lg:to-black/15" />
        <div className="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="container-custom grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12 xl:gap-20">
          <div>
            <nav aria-label="مسار الصفحة" className="mb-4 flex items-center gap-2 text-sm">
              <a href="/" className="hover:underline">الرئيسية</a>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span aria-current="page" className="font-bold text-gold">العروض</span>
            </nav>
            <h1 className="text-3xl font-extrabold !leading-snug sm:text-5xl xl:text-6xl">
              عروض المقاولات <span className="whitespace-nowrap text-gold">في الرياض</span>
            </h1>
            <p className="mt-3 max-w-xl text-base leading-8 text-white/90 md:text-lg md:leading-9">
              من ترميم حمام إلى بناء فيلا كاملة، حدّد الأعمال المطلوبة وأرسل صور الموقع أو المخططات المتاحة.
            </p>

            {active && (
              <div id="account-discount" className="mt-6 scroll-mt-20 border-r-2 border-gold pr-4">
                <h2 className="text-balance text-xl font-extrabold !leading-relaxed text-gold sm:text-2xl">
                  <BadgePercent className="ml-2 inline-block h-6 w-6" aria-hidden="true" />
                  {campaignLabel}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-7 text-white/90 sm:text-base sm:leading-8">
                  {campaignTerms}
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-col items-center gap-x-6 gap-y-1 sm:flex-row sm:flex-wrap">
              <Button asChild className="h-12 w-full rounded-xl bg-gold text-base font-bold text-black hover:bg-gold-400 sm:w-auto sm:px-5">
                {active ? (
                  <Link to="/create-account/?source=offers-3-discount">
                    سجّل للاستفادة من الخصم <ArrowLeft aria-hidden="true" />
                  </Link>
                ) : (
                  <a href="#project-quote">اطلب عرض سعر <ArrowDown aria-hidden="true" /></a>
                )}
              </Button>
              <a
                href="/villa-construction-cost-calculator-riyadh/"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:text-gold sm:text-base"
              >
                <Calculator className="h-5 w-5" aria-hidden="true" /> حاسبة تكلفة البناء
              </a>
            </div>
          </div>
          <ProjectQuote compact />
        </div>
      </section>

      <section className="bg-[#f7f5ef] px-5 py-12 sm:px-8 md:py-16">
        <div className="container-custom">
          <h2 className="text-2xl font-extrabold leading-relaxed md:text-3xl">
            ما الذي ترسله مع طلب التسعير؟
          </h2>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <a
                key={service.href}
                href={service.href + "/"}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline-offset-4"
              >
                <div className="relative">
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="h-44 w-full object-cover object-[center_60%]"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/85 to-transparent px-5 pb-3 pt-10 text-sm font-bold text-white">
                    <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                    حي {service.district}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="flex items-center justify-between gap-2 text-xl font-extrabold">
                    {service.name}
                    <ArrowLeft className="h-5 w-5 shrink-0 text-amber-800 motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" aria-hidden="true" />
                  </h3>
                  <p className="mt-2 leading-8 text-gray-700">{service.scope}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 px-5 py-12 sm:px-8 md:py-16">
        <div className="container-custom grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <div>
            <h2 className="text-2xl font-extrabold leading-relaxed md:text-3xl">
              أسئلة عن العروض والخدمات
            </h2>
            {!active && (
              <a href="/create-account/" className="mt-3 inline-block font-bold underline decoration-gold underline-offset-4">
                مزايا حساب العميل
              </a>
            )}
          </div>
          <div className="divide-y divide-gray-200">
            {faqItems.map((item) => (
              <article key={item.id} id={item.id} className="scroll-mt-20 py-5 first:pt-0">
                <h3 className="text-lg font-bold leading-8">{item.question}</h3>
                <p className="mt-2 leading-8 text-gray-700">{item.answer}</p>
                <a
                  href={`https://wa.me/${phone}?text=${encodeURIComponent(item.message)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-2 font-bold text-emerald-800 hover:underline"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  {item.action} عبر واتساب
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
