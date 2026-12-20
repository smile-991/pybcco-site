import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Minus, Plus } from "lucide-react";
import {
  bathroomGuide,
  bathroomGuideDate,
  bathroomLevels,
  bathroomRange,
  partialBathroom,
  tuwaiqProjectId,
} from "@/data/bathroomPrices";
import { TAX_NOTE } from "@/lib/estimateRates";
import { quoteUrl, trackQuoteClick } from "@/lib/projectQuote";

function latinDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}

const counterButton = "grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40";

export default function BathroomEstimate() {
  const [params] = useSearchParams();
  const fromTuwaiq = params.get("project") === tuwaiqProjectId;
  const [complete, setComplete] = useState(true);
  const [levelIndex, setLevelIndex] = useState(1);
  const [quantity, setQuantity] = useState("1");
  const level = bathroomLevels[levelIndex];
  const count = Number(quantity);
  const valid = /^\d+$/.test(quantity) && count > 0 && Number.isSafeInteger(count * level.high);
  const total = valid && complete ? bathroomRange(level, count) : null;

  function requestQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) return;
    const details = new FormData(event.currentTarget).get("details")?.toString().trim();
    const summary = [
      fromTuwaiq && "أرغب في تنفيذ مشابه لمشروع ترميم الحمامات في حي طويق.",
      complete ? `ترميم كامل، مستوى التشطيب: ${level.label}.` : "تعديل جزئي حسب المعاينة.",
      `عدد الحمامات: ${count}.`,
      total && `تقدير الحاسبة وفق دليل ${bathroomGuideDate}: ${total} ريال.`,
      details,
      "أرجو توضيح تكلفة المواد والتركيب وشمول ضريبة القيمة المضافة في عرض السعر.",
    ].filter(Boolean).join("\n");
    trackQuoteClick("bathroom", "whatsapp");
    window.open(quoteUrl("bathroom", "", summary), "_blank", "noopener,noreferrer");
  }

  return (
    <section
      id="bathroom-estimate"
      aria-labelledby="bathroom-estimate-heading"
      className="scroll-mt-20 border-y border-white/15 py-6 md:py-12"
    >
      <h2 id="bathroom-estimate-heading" className="text-xl font-extrabold leading-relaxed sm:text-2xl md:text-3xl">
        حاسبة تكلفة ترميم الحمامات
      </h2>
      {fromTuwaiq && (
        <p className="mt-3 border-r-2 border-gold pr-3 leading-7 text-white/85">
          طلبك يشير إلى مشروع حي طويق. التكلفة حسب اختياراتك أدناه.
        </p>
      )}

      <form
        onSubmit={requestQuote}
        data-clarity-mask="true"
        className="mt-4 grid items-start gap-4 md:grid-cols-2 md:gap-8"
      >
        <div className="grid min-w-0 gap-4">
          <fieldset className="min-w-0">
            <legend className="mb-2 font-bold">نطاق العمل</legend>
            <div className="grid grid-cols-2 gap-2">
              {[true, false].map(full => (
                <label key={String(full)} className="cursor-pointer">
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="scope"
                    value={full ? "full" : "partial"}
                    checked={complete === full}
                    onChange={() => setComplete(full)}
                  />
                  <span className="flex min-h-12 items-center justify-center rounded-xl border border-white/25 px-2 text-sm font-bold peer-checked:border-gold peer-checked:bg-gold/10 peer-checked:text-gold peer-focus-visible:ring-2 peer-focus-visible:ring-white">
                    {full ? "ترميم كامل" : "تعديل جزئي"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-end gap-2 sm:gap-4">
            {complete && (
              <label className="grid min-w-[8.5rem] flex-1 gap-2 font-bold">
                مستوى التشطيب
                <select
                  className="min-h-12 w-full rounded-xl border border-white/25 bg-stone-950 px-1 text-sm sm:px-3 sm:text-base"
                  value={levelIndex}
                  onChange={event => setLevelIndex(Number(event.target.value))}
                >
                  {bathroomLevels.map((item, index) => (
                    <option key={item.label} value={index}>{item.label}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="flex-1">
              <label className="mb-2 block font-bold" htmlFor="bathroom-count">عدد الحمامات</label>
              <div dir="ltr" className="flex items-center rounded-xl border border-white/25 p-px">
                <button
                  type="button"
                  aria-label="إنقاص عدد الحمامات"
                  className={counterButton}
                  disabled={valid && count <= 1}
                  onClick={() => setQuantity(valid ? String(count - 1) : "1")}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <input
                  id="bathroom-count"
                  inputMode="numeric"
                  value={quantity}
                  onChange={event => setQuantity(latinDigits(event.target.value))}
                  aria-invalid={!valid}
                  aria-describedby={valid ? undefined : "bathroom-count-error"}
                  className="h-11 w-10 flex-1 bg-transparent text-center text-lg font-bold"
                />
                <button
                  type="button"
                  aria-label="زيادة عدد الحمامات"
                  className={counterButton}
                  onClick={() => setQuantity(valid ? String(count + 1) : "1")}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          {!valid && (
            <p id="bathroom-count-error" role="alert" className="text-sm text-amber-200">
              أدخل عددًا صحيحًا للحمامات يبدأ من ١.
            </p>
          )}
          <p className="text-sm leading-6 text-white/75">
            {complete ? level.note : partialBathroom.note}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl bg-[#f7f5ef] p-4 text-stone-950 sm:p-6">
          <div aria-live="polite" aria-atomic="true">
            <p className="text-sm font-bold text-stone-600">
              {complete ? "الإجمالي التقديري بالريال السعودي" : "تكلفة التعديل الجزئي"}
            </p>
            <output className="mt-2 block break-words text-2xl font-black sm:text-3xl">
              {!valid ? "تحقق من العدد" : total ? <bdi dir="ltr">{total}</bdi> : "حسب المعاينة"}
            </output>
            {total && count > 1 && (
              <p className="mt-2 text-sm font-semibold">
                للحمام الواحد <bdi dir="ltr">{bathroomRange(level)}</bdi> ريال
              </p>
            )}
            {total && level.openEnded && <p className="mt-2 text-sm">قد تتجاوز التكلفة الرقم الأعلى.</p>}
          </div>
          <p className="mt-3 text-sm leading-6 text-stone-700">
            {complete
              ? <>تقديرات <Link className="font-bold underline underline-offset-4" to={`${bathroomGuide}#price-table`}>دليل {bathroomGuideDate}</Link> لحمامات قياسية متشابهة. تختلف حسب المقاسات والتمديدات والمواد.</>
              : "أضف وصفًا لما تريد تغييره، ويمكنك إرفاق الصور في واتساب."}
            {" "}{TAX_NOTE}
          </p>
          <details className="mt-3">
            <summary className="cursor-pointer py-1 text-sm font-bold">إضافة الحي والمقاسات (اختياري)</summary>
            <textarea
              name="details"
              aria-label="الحي والمقاسات وتفاصيل ترميم الحمام"
              placeholder="الملقا، ٢ × ٣ م، أريد نقل المغسلة"
              className="mt-2 block w-full rounded-xl border border-stone-300 bg-white p-3"
              rows={2}
              maxLength={360}
            />
          </details>
          <button
            type="submit"
            disabled={!valid}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-3 py-3 font-extrabold text-black hover:bg-gold-400 disabled:opacity-50"
          >
            <MessageCircle size={19} className="shrink-0" aria-hidden="true" />
            اطلب عرض سعر عبر واتساب
          </button>
        </div>
      </form>
    </section>
  );
}
