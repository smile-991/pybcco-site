import { FINISHING_RATES, TAX_NOTE } from "@/lib/estimateRates";
import { quoteUrl, trackQuoteClick } from "@/lib/projectQuote";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoHead from "@/components/SeoHead";

const CASE_STUDY_URL = "/case-study-villa-renovation-riyadh";
export default function VillaFinishingRiyadh() {
  const faqs = [
    {
      q: "كم سعر تشطيب الفلل في الرياض؟",
      a: `لتشطيب فيلا قائمة على العظم، تقدّر حاسبتنا تكلفة المتر المسطح بنحو ${FINISHING_RATES.commercial} ريال للمستوى التجاري و${FINISHING_RATES.standard} ريال للقياسي و${FINISHING_RATES.luxury} ريال للفاخر. يختلف السعر الفعلي حسب المواد والأعمال المتبقية. ${TAX_NOTE}`,
    },
    {
      q: "هل تقدمون تشطيب تسليم مفتاح؟",
      a: "نعم، نقدم تشطيب فلل تسليم مفتاح من البداية حتى التسليم النهائي مع إشراف هندسي ومتابعة تنفيذ.",
    },
    {
      q: "هل لديكم إشراف هندسي ومراقبين؟",
      a: "نعم، لدينا فريق إشراف هندسي ومراقبين لضبط الجودة والالتزام بالمواصفات وجدول التنفيذ.",
    },
    {
      q: "هل العمالة على الكفالة؟",
      a: "نعم، نملك عمالة نظامية على الكفالة لضمان الاستقرار وجودة التنفيذ وسرعة الإنجاز.",
    },
    {
      q: "كم مدة تشطيب الفيلا عادة؟",
      a: "تختلف المدة حسب مساحة الفيلا ومستوى التشطيب، وغالباً تتراوح بين 4 إلى 12 أسبوع حسب نطاق الأعمال وتوفر المواد.",
    },
    {
      q: "هل يمكن تنفيذ تشطيب جزئي فقط؟",
      a: "نعم، يمكن تنفيذ أعمال تشطيب جزئي مثل الدهانات أو الجبس أو الأرضيات أو الكهرباء والسباكة حسب الاتفاق.",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <SeoHead
        title="تشطيب فلل بالرياض | شركة بنيان الهرم للمقاولات"
        description="تشطيب فلل بالرياض من العظم حتى تسليم المفتاح بإشراف هندسي من بنيان الهرم. قارن تكلفة المتر حسب مستوى التشطيب واطلب عرض سعر حسب المساحة والمواصفات."
        canonical="https://pybcco.com/villa-finishing-riyadh"
        ogImage="https://pybcco.com/images/VillaFinishingRiyadh.webp"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "تشطيب فلل بالرياض",
            url: "https://pybcco.com/villa-finishing-riyadh",
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((x) => ({
              "@type": "Question",
              name: x.q,
              acceptedAnswer: { "@type": "Answer", text: x.a },
            })),
          },
        ]}
      />

      {/* HERO (full width background image + content) */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24">
        {/* Background image */}
        <img
          src="/images/VillaFinishingRiyadh.webp"
          alt="تشطيب فلل بالرياض"
          className="absolute inset-0 h-full w-full object-cover object-center"
          loading="eager"
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/65" />

        {/* Optional gold glow */}
        <div
          className="absolute inset-0 opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at top, rgba(245, 158, 11, 0.25), transparent 60%)",
          }}
        />

        {/* Content */}
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gold text-center">
            تشطيب فلل بالرياض باحترافية عالية وتسليم مفتاح
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/90">
            نبدأ من مرحلة الفيلا الحالية ونحدّد أعمال الكهرباء والسباكة والأرضيات والدهانات المتبقية.
            أرسل المساحة وصور الموقع لطلب تسعير التوريد والتنفيذ، أو{" "}
            <Link to={CASE_STUDY_URL} className="font-bold text-gold underline underline-offset-4">
              شاهد مراحل تشطيب فيلا في الرياض
            </Link>.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg hover:bg-gold/90 transition"
              onClick={() => {
                trackQuoteClick("finishing", "phone");
                window.location.href = "tel:+966550604837";
              }}
            >
              اتصل الآن
            </Button>

            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg hover:bg-gold/90 transition"
              onClick={() => {
                trackQuoteClick("finishing", "whatsapp");
                window.location.href = quoteUrl("finishing", "", "أرغب في تسعير تشطيب فيلا في الرياض.");
              }}
            >
              اطلب تسعير التشطيب عبر واتساب
            </Button>
          </div>

          {/* Cards داخل الهيرو */}
          <div className="mt-10 grid md:grid-cols-2 gap-6 text-right max-w-5xl mx-auto">
            <div className="bg-white/5 p-6 rounded-xl border border-gold/20 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-gold mb-3">عمالة على الكفالة</h3>
              <p className="text-white/80">
                نمتلك عمالة نظامية مدربة تضمن جودة التنفيذ وسرعة الإنجاز.
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-xl border border-gold/20 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-gold mb-3">إشراف هندسي كامل</h3>
              <p className="text-white/80">
                فريق مهندسين ومراقبين يتابع المشروع خطوة بخطوة حتى التسليم.
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-xl border border-gold/20 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-gold mb-3">تسليم مفتاح</h3>
              <p className="text-white/80">
                تنفيذ كامل من العظم حتى التشطيب النهائي بدون الحاجة لتعدد المقاولين.
              </p>
            </div>

            <div className="bg-white/5 p-6 rounded-xl border border-gold/20 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-gold mb-3">أسعار مرنة</h3>
              <p className="text-white/80">
                قارن تكلفة التشطيب التجاري والقياسي والفاخر حسب مسطحات فيلتك في{" "}
                <Link to="/villa-construction-cost-calculator-riyadh/?service=finishing" className="font-bold text-gold underline underline-offset-4">
                  حاسبة تكلفة الفيلا
                </Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ✅ CASE STUDY (Internal Link قوي + ثقة) */}
<section className="container mx-auto px-4 py-14">
  <div className="max-w-5xl mx-auto rounded-3xl overflow-hidden border border-gold/20 bg-white/5 backdrop-blur-sm shadow-sm">
    <div className="grid lg:grid-cols-2">
      <div className="relative">
        <div className="aspect-[16/10] lg:h-full lg:aspect-auto overflow-hidden">
          <img
            src="/casestudy/main.webp"
            alt="دراسة حالة تشطيب وتجديد فيلا بالرياض قبل وبعد"
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        <div className="absolute top-4 right-4 flex flex-wrap gap-2">
          <span className="bg-black/70 text-white text-xs font-bold px-3 py-1 rounded-full">
            قبل/بعد
          </span>
          <span className="bg-gold text-black text-xs font-bold px-3 py-1 rounded-full">
            دراسة حالة
          </span>
        </div>
      </div>

      <div className="p-6 sm:p-8 flex flex-col justify-center text-right">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          شاهد دراسة حالة حقيقية لمشروع تشطيب وتجديد فيلا بالرياض
        </h2>

        <p className="mt-3 text-white/75 leading-relaxed">
          شاهد صور الموقع قبل التجديد، ثم أعمال الهدم والتأسيس والتشطيبات الداخلية والخارجية حتى التسليم.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Button
            asChild
            className="bg-gold text-black font-bold px-6 hover:bg-gold/90"
          >
            <Link to={CASE_STUDY_URL}>عرض دراسة الحالة</Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="text-gold bg-transparent hover:bg-white/10 px-6"
          >
            <Link to="/projects">مشاريع أخرى</Link>
          </Button>
        </div>
      </div>
    </div>
  </div>
</section>

      {/* WHY US */}
      <section className="container mx-auto px-4 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          لماذا <span className="text-gold">بنيان الهرم</span>؟
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: "تسليم مفتاح", desc: "من العظم إلى التشطيب النهائي وتسليم جاهز للسكن." },
            { title: "عمالة على الكفالة", desc: "استقرار وجودة تنفيذ بدون مفاجآت وتبديل مستمر." },
            { title: "إشراف هندسي", desc: "مهندسون ومراقبون لضبط الجودة والالتزام." },
            { title: "أسعار مرنة", desc: "خيارات متعددة حسب المواد ورغبة العميل." },
            { title: "سرعة وتنظيم", desc: "خطة زمنية واضحة وتقارير متابعة." },
            { title: "جودة تشطيب عالية", desc: "تفاصيل تنفيذ نظيفة ومعايير تشطيب ممتازة." },
          ].map((x, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <div className="text-lg font-bold">{x.title}</div>
              <div className="mt-2 text-white/70 leading-relaxed">{x.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="container mx-auto px-4 mt-6">
  <p className="text-sm opacity-80 text-center">
    قبل توقيع أي عقد، اطلع على{" "}
    <Link
      to="/engineering-insights/how-to-choose-construction-company-riyadh"
      className="underline underline-offset-4 text-gold hover:opacity-80"
    >
      رؤى هندسية: كيف تختار أفضل شركة مقاولات في الرياض؟
    </Link>
  </p>
</div>

      {/* SERVICES */}
      <p className="mt-8 text-white/60 text-center max-w-4xl mx-auto">
        نحن{" "}
        <a
          href="/construction-company-riyadh"
          className="text-gold font-bold hover:underline"
        >
          شركة مقاولات بالرياض
        </a>{" "}
        نقدم خدمات تشطيب فلل، ترميم مباني، بناء عظم، وصيانة عامة، مع التزام كامل
        بالجودة والجدول الزمني.
      </p>

{/* PROJECT TRACKING SYSTEM LINK */}
<section className="container mx-auto px-4 py-10">
  <div className="max-w-5xl mx-auto bg-white/5 border border-white/10 rounded-2xl p-6 text-right">
    <h2 className="text-xl sm:text-2xl font-bold text-gold">
      ميزة احترافية: نظام متابعة رقمي كامل لمشروع التشطيب
    </h2>

    <p className="mt-4 text-white/80 leading-relaxed">
      في PYBCCO لا نعتمد على المتابعة التقليدية فقط، بل ندير مشاريع التشطيب عبر{" "}
      <Link
        to="/project-tracking-system-riyadh"
        className="text-gold font-bold hover:underline"
      >
        نظام متابعة رقمي احترافي
      </Link>{" "}
      يتيح للعميل متابعة نسبة الإنجاز، مراجعة الدفعات، تحميل العقود، والاطلاع على التحديثات بالصور — لضمان الشفافية وحفظ الحقوق في كل مرحلة.
    </p>
  </div>
</section>

      <section className="container mx-auto px-4 pb-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          خدماتنا في <span className="text-gold">تشطيب الفلل</span>
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            "تشطيب داخلي كامل (دهانات، جبس، أرضيات، أبواب)",
            "تشطيب خارجي وواجهات",
            "ترميم وصيانة الفلل والمباني",
            "أعمال سباكة وكهرباء وتكييف (حسب الاتفاق)",
            "إدارة كامل المشروع + توريد مواد حسب رغبة العميل",
            "تسليم مفتاح مع إشراف هندسي",
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <div className="text-white/80">{item}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ✅ FAQ VISIBLE */}
      <section className="container mx-auto px-4 pb-14 text-right max-w-4xl" dir="rtl">
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          الأسئلة الشائعة حول <span className="text-gold">تشطيب الفلل بالرياض</span>
        </h2>

        <div className="mt-8 space-y-6 text-white/80 leading-relaxed">
          {faqs.map((x, i) => (
            <div key={i}>
              <h3 className="font-bold text-white mb-2">{x.q}</h3>
              <p>{x.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INTERNAL LINKS */}
      <section className="container mx-auto px-4 pb-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-center">
          خدمات أخرى في <span className="text-gold">الرياض</span>
        </h2>

        <p className="mt-4 text-white/70 text-center max-w-3xl mx-auto">
          اختر الخدمة المناسبة لمرحلة مشروعك.
        </p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "شركة مقاولات بالرياض", href: "/construction-company-riyadh" },
            { title: "ترميم فلل بالرياض", href: "/villa-renovation-riyadh" },
            { title: "بناء عظم بالرياض", href: "/villa-bone-construction-riyadh" },
            { title: "تشطيب شقق بالرياض", href: "/apartment-finishing-riyadh" },
            { title: "أسعار تشطيب فلل بالرياض", href: "/villa-finishing-price-riyadh" },
            { title: "مقاول ترميم منازل بالرياض", href: "/home-renovation-company-riyadh" },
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

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <div className="bg-gradient-to-b from-white/10 to-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold">هل ترغب في تسعير تشطيب فيلتك؟</h3>
          <p className="mt-3 text-white/70">
            تواصل معنا، ونرتب زيارة ومعاينة، ونقدّم عرض سعر مرن حسب مستوى المواد.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg"
              onClick={() => {
                trackQuoteClick("finishing", "phone");
                window.location.href = "tel:+966550604837";
              }}
            >
              اتصال مباشر
            </Button>

            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg hover:opacity-90 transition"
              onClick={() => {
                trackQuoteClick("finishing", "whatsapp");
                window.location.href = quoteUrl("finishing", "", "أرغب في تسعير تشطيب فيلا في الرياض.");
              }}
            >
              واتساب الآن
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
