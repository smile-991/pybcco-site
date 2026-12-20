import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { phone, trackQuoteClick } from "@/lib/projectQuote";

const categoryNames = {
  wood: "بديل الخشب PVC",
  shipboard: "بديل الشيبورد WPC",
  marble: "بديل الرخام",
};

type Props = {
  category: keyof typeof categoryNames;
  model: string;
  dimensions: string;
  boardPrice: number;
  installationPrice: number;
};

export default function DecorProductActions({
  category,
  model,
  dimensions,
  boardPrice,
  installationPrice,
}: Props) {
  const product = `${categoryNames[category]}، موديل ${model}`;
  const unit = category === "wood" ? "للمتر الطولي" : "للمتر المربع";
  const message = [
    `السلام عليكم، أرغب في عرض سعر لتوريد وتركيب ${product}.`,
    `مقاس اللوح ${dimensions}، وسعره المعروض ${boardPrice} ريال. التركيب ${installationPrice} ريال ${unit}.`,
    "هل الموديل متوفر؟ وما المقاسات المطلوبة لتقدير الكمية؟",
    `https://pybcco.com/decor/${category}/#${model}`,
  ].join("\n");
  const search = new URLSearchParams({ category, model });

  return (
    <div className="mt-5 flex flex-wrap gap-3">
      <Button asChild className="flex-1 bg-gold font-bold text-black hover:bg-gold/90">
        <a
          href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
          onClick={() => trackQuoteClick("decor", "whatsapp")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`طلب/استفسار عبر واتساب عن ${product}`}
        >
          طلب/استفسار
        </a>
      </Button>
      <Button asChild variant="outline" className="font-bold">
        <a href={`/villa-finishing-price-riyadh/?${search}#boq`} aria-label={`احسب تكلفة ${product}`}>
          <Calculator className="ml-2 h-4 w-4" aria-hidden="true" />
          احسب
        </a>
      </Button>
    </div>
  );
}
