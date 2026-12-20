import { useEffect, useRef, useState } from "react";
import { Handshake } from "lucide-react";

const LOGOS = [
  "kafd",
  "kaec",
  "kkia",
  "mcdonalds",
  "nesma",
  "mbl",
  "built",
  "salini",
  "sela",
  "tarfeeh",
  "derrah",
  "marco",
];

function SmartLogo({ name }: { name: string }) {
  const [src, setSrc] = useState(`/clients/${name}.webp`);
  const [triedPng, setTriedPng] = useState(false);

  return (
    <img
      src={src}
      alt={`شعار ${name}`}
      className="h-11 w-full max-w-36 sm:h-14 object-contain opacity-95 hover:opacity-100 transition-all duration-300"
      loading="lazy"
      decoding="async"
      onError={() => {
        // إذا webp فشل لأي سبب، جرّب png (احتياط)
        if (!triedPng && src.toLowerCase().endsWith(".webp")) {
          setTriedPng(true);
          setSrc(`/clients/${name}.png`);
        }
      }}
    />
  );
}

export default function Partners() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="partners"
      ref={sectionRef}
      className="px-4 py-9 sm:py-16 bg-gray-50 relative overflow-hidden"
    >
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div
          className={`text-center mb-6 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <span className="inline-block bg-gold/10 text-amber-800 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            شركاؤنا
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            نفخر بـ <span className="text-amber-800">شراكتنا</span> مع كبرى الشركات
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            نعمل مع نخبة من الشركات والمؤسسات الرائدة في المملكة العربية السعودية
          </p>
        </div>

        {/* Clients Logos */}
        <div
          className={`mt-5 transition-all duration-700 delay-200 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-5 items-center">
            {LOGOS.map((name, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-2 sm:p-5 flex items-center justify-center shadow-md border border-gray-100 hover:shadow-xl transition-all duration-300"
              >
                <SmartLogo name={name} />
              </div>
            ))}
          </div>
        </div>

        {/* Become Partner CTA */}
        <div
          className={`mt-6 text-center transition-all duration-700 delay-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
        >
          <div className="bg-gradient-to-r from-gold/20 to-gold/5 rounded-2xl p-4 sm:p-8 max-w-2xl mx-auto border border-gold/20">
            <Handshake className="w-16 h-16 text-gold mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              كن شريكاً في النجاح
            </h3>
            <p className="text-gray-600 mb-6">
              نرحب بالشراكات الاستراتيجية مع الشركات والمؤسسات التي تبحث عن جودة
              عالية وخبرة موثوقة
            </p>
            <button
              onClick={() =>
                document
                  .querySelector("#contact")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="bg-gold hover:bg-gold/90 text-black font-bold px-8 py-3 rounded-xl transition-colors"
            >
              تواصل معنا للشراكة
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}