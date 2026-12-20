import { FINISHING_RATES, TAX_NOTE } from "@/lib/estimateRates";

const levels = [
  ["تجاري", FINISHING_RATES.commercial],
  ["قياسي", FINISHING_RATES.standard],
  ["فاخر", FINISHING_RATES.luxury],
] as const;

export default function FinishingEstimateTable({ area }: { area: number }) {
  return (
    <>
      <div className="mt-6 overflow-x-auto rounded-2xl border">
        <table className="w-full text-right text-sm">
          <caption className="sr-only">تكلفة التشطيب فقط لفيلا مسطحاتها {area} م² بالريال السعودي</caption>
          <thead className="bg-muted/60">
            <tr>
              <th scope="col" className="p-2.5 sm:p-4">المستوى</th>
              <th scope="col" className="p-2.5 sm:p-4">سعر المتر</th>
              <th scope="col" className="p-2.5 sm:p-4">تكلفة {area} م²</th>
            </tr>
          </thead>
          <tbody>
            {levels.map(([label, rate]) => (
              <tr key={label} className="border-t">
                <th scope="row" className="p-2.5 font-medium sm:p-4">{label}</th>
                <td className="p-2.5 sm:p-4">{rate.toLocaleString("ar-SA")} ريال</td>
                <td className="p-2.5 sm:p-4">{(area * rate).toLocaleString("ar-SA")} ريال</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-7 text-zinc-600">
        التقديرات للتشطيب فقط بعد اكتمال العظم. {TAX_NOTE}
      </p>
    </>
  );
}
