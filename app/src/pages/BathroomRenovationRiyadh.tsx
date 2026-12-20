import { ArrowDown, ArrowLeft, Calculator, ChevronLeft, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import BathroomEstimate from "@/components/BathroomEstimate";
import ProjectQuote from "@/components/ProjectQuote";
import SeoHead from "@/components/SeoHead";
import { bathroomGuide, bathroomService, tuwaiqProjectId } from "@/data/bathroomPrices";

const site = "https://pybcco.com";
const canonical = `${site}/bathroom-renovation-riyadh/`;
const title = "ترميم حمامات بالرياض | تجديد جزئي وكامل | بنيان الهرم";
const description =
  "اطلب عرض سعر لترميم حمامك في الرياض. نحدد معك أعمال السباكة والعزل والبلاط والأدوات الصحية حسب حالة الحمام. شاهد صور تنفيذنا في حي طويق.";
const cover = "/projects/toaiq/toaiq-bathroom-renovation-06.webp";
const coverAlt = "مغسلة ومرآة ورفوف جدارية مضاءة من مشروع ترميم حمامات بحي طويق";

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "ترميم حمامات بالرياض",
    serviceType: "ترميم وتجديد الحمامات",
    description,
    url: canonical,
    image: `${site}${cover}`,
    areaServed: { "@type": "City", name: "الرياض" },
    provider: { "@id": `${site}/#localbusiness` },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "الرئيسية", item: site },
      {
        "@type": "ListItem",
        position: 2,
        name: "ترميم المنازل",
        item: `${site}/home-renovation-company-riyadh/`,
      },
      { "@type": "ListItem", position: 3, name: "ترميم الحمامات", item: canonical },
    ],
  },
];

export default function BathroomRenovationRiyadh() {
  return (
    <main dir="rtl" className="min-h-screen bg-black pb-16 pt-24 text-right text-white">
      <SeoHead
        title={title}
        description={description}
        canonical={canonical}
        ogImage={`${site}${cover}`}
        ogImageAlt={coverAlt}
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <nav aria-label="مسار الصفحة" className="flex flex-wrap items-center gap-2 text-sm text-white/70">
          <Link to="/" className="hover:text-gold">الرئيسية</Link>
          <ChevronLeft size={14} aria-hidden="true" />
          <Link to="/home-renovation-company-riyadh" className="hover:text-gold">ترميم المنازل</Link>
          <ChevronLeft size={14} aria-hidden="true" />
          <span aria-current="page">ترميم الحمامات</span>
        </nav>

        <section className="grid items-center gap-7 pb-12 pt-8 md:grid-cols-2 md:gap-12 lg:gap-20">
          <div>
            <h1 className="text-[clamp(1.875rem,9vw,2.25rem)] font-black leading-snug lg:text-[clamp(2.5rem,4.7vw,3.5rem)]">
              ترميم حمامات <span className="text-gold">بالرياض</span>
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-lg leading-9 text-white/80">
              هل تريد تغيير المغسلة والخلاطات أم تجديد الحمام بالكامل؟
              نراجع معك الصور والمقاسات لنحدد ما يحتاج إلى استبدال وما يمكنك الاحتفاظ به.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href="#project-quote"
                className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-gold px-6 py-3 font-extrabold text-black hover:bg-gold-300 lg:w-auto"
              >
                اطلب عرض سعر لحمامك
                <ArrowDown size={18} aria-hidden="true" />
              </a>
              <a
                href="#bathroom-estimate"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 font-bold text-white hover:text-gold lg:w-auto"
              >
                <Calculator size={18} aria-hidden="true" />
                احسب تكلفة الترميم
              </a>
            </div>
          </div>

          <figure className="relative aspect-[7/6] overflow-hidden rounded-3xl md:aspect-[5/6]">
            <img
              src={cover}
              alt={coverAlt}
              width={899}
              height={1599}
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_73%] md:object-[50%_65%]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-gradient-to-t from-black/85 to-transparent px-5 pb-5 pt-16 text-sm font-bold">
              <MapPin size={17} className="text-gold" aria-hidden="true" />
              من أعمالنا في حي طويق
            </figcaption>
          </figure>
        </section>

        <BathroomEstimate />

        <section className="py-10 md:py-14">
          <h2 className="text-2xl font-extrabold leading-relaxed md:text-3xl">
            ما الذي يشمله عرض السعر؟
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-14">
            <div>
              <h3 className="text-xl font-bold text-gold">تجديد جزئي</h3>
              <p className="mt-2 leading-8 text-white/80">
                حدّد القطع التي تريد تغييرها، مثل المغسلة أو الخلاطات أو حاجز
                الدش الزجاجي. نراجع المقاسات ومواقع التوصيلات لمعرفة ما إذا
                كان التركيب يتطلب تعديل السباكة أو فكّ جزء من البلاط.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gold">ترميم كامل</h3>
              <p className="mt-2 leading-8 text-white/80">
                نحدد معك أعمال الإزالة وترحيل المخلفات، وتمديدات المياه والصرف،
                والعزل واختباره، وتركيب البلاط والأدوات الصحية. أخبرنا إذا كنت
                ستشتري بعض المواد بنفسك لنفصل تكلفة توريدها عن التركيب.
              </p>
            </div>
          </div>
          <Link to={bathroomGuide} className="mt-4 inline-flex min-h-12 items-center gap-2 font-bold text-gold hover:underline">
            دليل تكلفة ترميم الحمام حسب البند
            <ArrowLeft size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>

      <ProjectQuote initialService="bathroom" />

      <section id="tuwaiq-project" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-7 px-5 pt-12 sm:px-8 md:grid-cols-2 md:gap-12">
        <div>
          <h2 className="text-2xl font-extrabold leading-relaxed md:text-3xl">
            من موقع التنفيذ في حي طويق
          </h2>
          <p className="mt-4 leading-8 text-white/80">
            شمل ترميم الحمامات في هذا المشروع أعمال السباكة والتشطيب.
            استُخدمت تجاويف الجدار بجانب المرآة لتوفير رفوف من دون تقليل مساحة
            الحركة، وفصلنا منطقة الدش بحاجز زجاجي بإطار أسود.
          </p>
          <p className="mt-3 leading-8 text-white/80">
            إذا رغبت في تنفيذ تفاصيل مشابهة، أرفق في محادثة واتساب صورة من مدخل
            الحمام وأخرى لمنطقة الدش، واذكر ما ترغب بتغييره.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              to={`${bathroomService}?project=${tuwaiqProjectId}#bathroom-estimate`}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-4 font-bold text-black hover:bg-gold-300"
            >
              <Calculator size={18} aria-hidden="true" />
              احسب تكلفة مشابهة
            </Link>
            <a href="#project-quote" className="inline-flex min-h-12 items-center gap-2 font-bold text-gold hover:underline">
              اطلب تسعير الترميم
              <ArrowLeft size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <img
            src="/projects/toaiq/toaiq-bathroom-renovation-01.webp"
            alt="تجهيز الرفوف بجوار المغسلة والمرآة في حمام بحي طويق"
            width={899}
            height={1599}
            loading="lazy"
            className="rounded-2xl"
          />
          <img
            src="/projects/toaiq/toaiq-bathroom-renovation-04.webp"
            alt="تركيب حاجز الدش الزجاجي بإطار أسود في مشروع طويق"
            width={899}
            height={1599}
            loading="lazy"
            className="rounded-2xl"
          />
        </div>
      </section>
    </main>
  );
}
