import { memo, useLayoutEffect, useMemo, useState } from "react";
import { BOQ_UNIFIED, type BoqItem } from "@/data/boqUnified";
import { Button } from "@/components/ui/button";

type Level = "commercial" | "standard" | "luxury";

const LEVEL_FACTOR: Record<Level, number> = {
  commercial: 0.9, // -10%
  standard: 1.0, // baseline
  luxury: 1.15, // +15%
};

function formatSAR(value: number) {
  return new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(
    Math.round(value)
  );
}

const categories = ["الكل", ...new Set(BOQ_UNIFIED.map((item) => item.category))];

function itemKey(item: BoqItem) {
  return `${item.category}|${item.name}`;
}

function normalizeDigits(value: string) {
  return value.trim()
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/٫/g, ".");
}

// Respect digit grouping and decimal separators. Never turn "-5" or "1e3" into a different price.
function parseQuantity(value: string | undefined) {
  if (!value) return 0;
  let normalized = normalizeDigits(value);
  if (/^\d{1,3}(?:[,٬]\d{3})+(?:\.\d+)?$/.test(normalized)) {
    normalized = normalized.replace(/[,٬]/g, "");
  } else {
    normalized = normalized.replace(/[,،]/, ".");
  }
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return NaN;
  const number = Number(normalized);
  return Number.isFinite(number) && number <= Number.MAX_SAFE_INTEGER ? number : NaN;
}

type Draft = {
  category: string;
  quantities: Record<string, string>;
  summary: boolean;
  query: string;
};

// Keep only recognized catalogue words, never an arbitrary search or contact detail.
function catalogQuery(value: unknown) {
  if (typeof value !== "string") return "";
  const term = value.trim().toLowerCase();
  return term && BOQ_UNIFIED.some(({name}) => name.toLowerCase().includes(term)) ? term : "";
}

function restoreDraft(storageKey: string, category: string): Draft {
  const draft: Draft = { category, quantities: {}, summary: false, query: "" };
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (categories.includes(stored?.category)) draft.category = stored.category;
    draft.summary = stored?.summary === true;
    draft.query = catalogQuery(stored?.query);
    for (const item of BOQ_UNIFIED) {
      const key = itemKey(item);
      const value = stored?.quantities?.[key];
      if (typeof value === "string" && Number.isFinite(parseQuantity(value))) {
        draft.quantities[key] = value;
      }
    }
  } catch {
    // The calculator also works when browser storage is unavailable.
  }
  return draft;
}

export type SavedBoqItem = {
  title: string;
  quantity: number;
  unit: string;
  total: number;
};

function BoqCalculator({
  level,
  storageKey,
  initialCategory,
  preferredItem,
  onItemsChange,
}: {
  level: Level;
  storageKey: string;
  initialCategory: string;
  preferredItem?: string;
  onItemsChange: (items: SavedBoqItem[]) => void;
}) {
  const [draft] = useState(() => restoreDraft(storageKey, initialCategory));
  const [query, setQuery] = useState(draft.query);
  const [activeCategory, setActiveCategory] = useState(draft.category);
  const [qtyByKey, setQtyByKey] = useState(draft.quantities);
  const [showSummary, setShowSummary] = useState(draft.summary);
  const factor = LEVEL_FACTOR[level];

  function reset() {
    setQuery("");
    setQtyByKey({});
    setActiveCategory(initialCategory);
    setShowSummary(false);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      activeCategory === "الكل"
        ? BOQ_UNIFIED
        : BOQ_UNIFIED.filter((x) => (x.category || "").trim() === activeCategory);

    const matches = base.filter((x) => x.name.toLowerCase().includes(q));
    if (preferredItem) {
      matches.sort((a, b) => Number(b.name.startsWith(preferredItem)) - Number(a.name.startsWith(preferredItem)));
    }
    return matches;
  }, [activeCategory, query, preferredItem]);

  // Always price the entire selection, including rows hidden by the current filter.
  const { savedItems, validQuantities, hasError } = useMemo(() => {
    const items: SavedBoqItem[] = [];
    const validQuantities: Record<string, string> = {};
    let hasError = false;
    for (const item of BOQ_UNIFIED) {
      const key = itemKey(item);
      const quantity = parseQuantity(qtyByKey[key]);
      const total = quantity * item.basePrice * factor;
      if (!Number.isFinite(total) || total > Number.MAX_SAFE_INTEGER) {
        hasError = true;
      } else if (qtyByKey[key]) {
        validQuantities[key] = qtyByKey[key];
        if (quantity > 0) items.push({ title: item.name, quantity, unit: item.unit, total });
      }
    }
    return {
      savedItems: items.sort((a, b) => a.title.localeCompare(b.title, "ar")),
      validQuantities,
      hasError,
    };
  }, [qtyByKey, factor]);

  const cartCount = savedItems.length;
  const cartTotal = savedItems.reduce((sum, item) => sum + item.total, 0);

  useLayoutEffect(() => {
    onItemsChange(hasError ? [] : savedItems);
  }, [hasError, savedItems, onItemsChange]);

  // Store only catalog keys and validated quantities. Recalculate totals with current prices.
  useLayoutEffect(() => {
    try {
      const search = catalogQuery(query);
      if (!Object.keys(validQuantities).length && activeCategory === initialCategory && !search) {
        sessionStorage.removeItem(storageKey);
      } else {
        sessionStorage.setItem(storageKey, JSON.stringify({
          category: activeCategory, quantities: validQuantities, summary: showSummary, query: search,
        }));
      }
    } catch {
      // Private browsing and full storage must not block the estimate.
    }
  }, [storageKey, initialCategory, activeCategory, validQuantities, showSummary, query]);

  return (
    <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-white/80">عدد البنود المختارة <strong>{cartCount}</strong></p>
        <Button variant="secondary" onClick={reset} className="bg-white/10 text-white hover:bg-white/15">
          تصفير الكميات
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-1">
          <label htmlFor="boq-category" className="block text-sm text-white/80 mb-2">القسم</label>
          <select
            id="boq-category"
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-3 outline-none focus:border-white/30"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-black">
                {c.startsWith("تكسيات بديل") ? "تكسيات الجدران" : c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="boq-search" className="block text-sm text-white/80 mb-2">بحث عن بند</label>
          <input
            id="boq-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: جبس مقاوم للرطوبة / إنارة / انترلوك..."
            className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
          />
          <div className="mt-2 text-xs text-white/50">
            عدد البنود المطابقة: {filtered.length}
          </div>
        </div>
      </div>

      {hasError && (
        <p role="alert" className="mt-3 text-sm text-amber-200">
          راجع الكميات المميزة قبل طلب عرض السعر. أدخل رقمًا موجبًا مثل ١٢٫٥ أو امسح الكمية.
          <button type="button" className="mr-2 underline" onClick={() => {
            setActiveCategory("الكل");
            setQuery("");
            requestAnimationFrame(() => document.querySelector<HTMLInputElement>('#boq input[aria-invalid="true"]')?.focus());
          }}>
            تصحيح الكمية
          </button>
        </p>
      )}
      {!filtered.length && <p className="mt-3 text-sm">لا توجد بنود مطابقة. جرّب كلمة أخرى أو غيّر القسم.</p>}

      <div className="mt-5 rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 bg-black/40 px-3 py-2 text-xs text-white/70">
          <div className="col-span-7">البند</div>
          <div className="col-span-2">الوحدة</div>
          <div className="col-span-3">الكمية</div>
        </div>

        {filtered.map((it) => {
          const key = itemKey(it);
          const qtyStr = qtyByKey[key] ?? "";
          const amountPreview = parseQuantity(qtyStr) * it.basePrice * factor;
          const invalid = !Number.isFinite(amountPreview) || amountPreview > Number.MAX_SAFE_INTEGER;

          return (
            <div
              key={key}
              className={`grid grid-cols-12 gap-2 px-3 py-3 border-t border-white/10 items-center ${preferredItem && it.name.startsWith(preferredItem) ? "bg-gold/10" : ""}`}
            >
              <div className="col-span-7 text-sm leading-relaxed">{it.name}</div>
              <div className="col-span-2 text-xs text-white/70">{it.unit === "م2" ? "م²" : it.unit}</div>

              <div className="col-span-3">
                <input
                  value={qtyStr}
                  onChange={(e) => {
                    const clean = normalizeDigits(e.target.value);
                    setQtyByKey((previous) => ({ ...previous, [key]: clean }));
                  }}
                  aria-label={`كمية ${it.name}`}
                  aria-invalid={invalid}
                  dir="ltr"
                  inputMode="decimal"
                  placeholder="0"
                  className="w-full rounded-lg bg-black/40 border border-white/20 px-1 py-2 text-center outline-none focus:border-gold aria-invalid:border-amber-300"
                />

                {invalid && <div className="mt-1 text-xs text-amber-200">راجع الكمية</div>}
                {!invalid && amountPreview > 0 && (
                  <div className="mt-1 text-xs text-white/60">
                    تقديري لهذا البند:{" "}
                    <span className="text-gold font-bold">
                      {formatSAR(amountPreview)} ريال
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button
            className="bg-gold text-black font-bold"
            disabled={hasError}
            onClick={() => setShowSummary(true)}
          >
            إظهار ملخص البنود
          </Button>

          <div className="text-xs text-white/60">
            عدد البنود المضافة: <span className="font-bold">{cartCount}</span>
          </div>
        </div>

        <Button
          variant="secondary"
          className="bg-white/10 border border-white/15 text-white hover:bg-white/15"
          onClick={reset}
        >
          تصفير البنود
        </Button>
      </div>

      {showSummary && !hasError &&
        (cartCount > 0 ? (
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div className="text-lg font-bold">ملخص البنود المضافة</div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs leading-6 md:text-sm">
                <thead className="text-white/70">
                  <tr className="border-b border-white/10">
                    <th className="py-2 text-right">البند</th>
                    <th className="px-1 py-2 text-center">الكمية</th>
                    <th className="px-1 py-2 text-center">الوحدة</th>
                    <th className="pl-1 py-2 text-left">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {savedItems.map((x, index) => (
                    <tr key={`${x.title}-${index}`} className="border-b border-white/10">
                      <td className="py-2 text-right">{x.title}</td>
                      <td className="py-2 text-center">{x.quantity}</td>
                      <td className="py-2 text-center text-white/70">{x.unit}</td>
                      <td className="py-2 text-left font-bold">
                        {formatSAR(x.total)} ريال
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 text-sm text-white/80">
              إجمالي جميع البنود:{" "}
              <span className="text-gold font-extrabold">
                {formatSAR(cartTotal)} ريال
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
            لم تُضف أي بنود بعد.
            <div className="mt-2 text-xs text-white/60">
              اكتب الكمية داخل أي بند ليتم احتسابه وإضافته تلقائيًا إلى الملخص.
            </div>
          </div>
        ))}

      <div className="mt-3 text-xs text-white/60">
        ملاحظة: هذه الحاسبة مخصصة لتقدير البنود والكميات بشكل تفصيلي. إذا كنت تبحث
        عن تقدير سريع للمشروع بالكامل، استخدم حاسبة المقطوعية من الرابط الموجود
        أعلى الصفحة.
      </div>
    </div>
  );
}

export default memo(BoqCalculator);
