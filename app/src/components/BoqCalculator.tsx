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

function groupByCategory(items: BoqItem[]) {
  const map = new Map<string, BoqItem[]>();
  for (const it of items) {
    const key = it.category?.trim() || "غير مصنف";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(it);
  }
  return Array.from(map.entries()).map(([category, list]) => ({
    category,
    items: list,
  }));
}

function itemKey(item: BoqItem) {
  return `${item.category}|${item.name}`;
}

function cleanQuantity(value: string) {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace("٫", ".")
    .replace(/[^\d.]/g, "");
}

export type SavedBoqItem = {
  title: string;
  quantity: number;
  unit: string;
  total: number;
};

function BoqCalculator({
  level,
  onTotalChange,
  onItemsChange,
}: {
  level: Level;
  onTotalChange: (total: number) => void;
  onItemsChange?: (items: SavedBoqItem[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("الكل");
  const [qtyByKey, setQtyByKey] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false);

  const factor = LEVEL_FACTOR[level];

  const grouped = useMemo(() => groupByCategory(BOQ_UNIFIED), []);
  const categories = useMemo(
    () => ["الكل", ...grouped.map((g) => g.category)],
    [grouped]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base =
      activeCategory === "الكل"
        ? BOQ_UNIFIED
        : BOQ_UNIFIED.filter((x) => (x.category || "").trim() === activeCategory);

    if (!q) return base;
    return base.filter((x) => (x.name || "").toLowerCase().includes(q));
  }, [activeCategory, query]);

  // Always price the entire selection, including rows hidden by the current filter.
  const savedItems = useMemo<SavedBoqItem[]>(() => {
    const items: SavedBoqItem[] = [];
    for (const item of BOQ_UNIFIED) {
      const quantity = Number(qtyByKey[itemKey(item)]);
      const total = quantity * item.basePrice * factor;
      if (quantity > 0 && total > 0 && Number.isFinite(total)) {
        items.push({ title: item.name, quantity, unit: item.unit, total });
      }
    }
    return items.sort((a, b) => a.title.localeCompare(b.title, "ar"));
  }, [qtyByKey, factor]);

  const cartCount = savedItems.length;
  const cartTotal = savedItems.reduce((sum, item) => sum + item.total, 0);

  // Publish both values before the browser can display a stale WhatsApp link.
  useLayoutEffect(() => {
    onTotalChange(cartTotal);
    onItemsChange?.(savedItems);
  }, [cartTotal, savedItems, onTotalChange, onItemsChange]);

  return (
    <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="text-lg font-bold">تفصيل البنود (اختياري)</div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-1">
          <div className="text-sm text-white/70 mb-2">القسم</div>
          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-3 outline-none focus:border-white/30"
          >
            {categories.map((c) => (
              <option key={c} value={c} className="bg-black">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <div className="text-sm text-white/70 mb-2">بحث عن بند</div>
          <input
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

      <div className="mt-5 rounded-xl border border-white/10 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 bg-black/40 px-3 py-2 text-xs text-white/70">
          <div className="col-span-7">البند</div>
          <div className="col-span-2">الوحدة</div>
          <div className="col-span-3">الكمية</div>
        </div>

        {filtered.map((it) => {
          const key = itemKey(it);
          const qtyStr = qtyByKey[key] ?? "";
          const qty = Number(qtyStr) || 0;
          const amountPreview = qty > 0 ? qty * it.basePrice * factor : 0;

          return (
            <div
              key={key}
              className="grid grid-cols-12 gap-2 px-3 py-3 border-t border-white/10 items-center"
            >
              <div className="col-span-7 text-sm leading-relaxed">{it.name}</div>
              <div className="col-span-2 text-xs text-white/70">{it.unit}</div>

              <div className="col-span-3">
                <input
                  value={qtyStr}
                  onChange={(e) => {
                    const clean = cleanQuantity(e.target.value);
                    setQtyByKey((previous) => ({ ...previous, [key]: clean }));
                  }}
                  aria-label={`كمية ${it.name}`}
                  inputMode="decimal"
                  placeholder="0"
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-3 py-2 outline-none focus:border-white/30"
                />

                {Number.isFinite(amountPreview) && amountPreview > 0 && (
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
          onClick={() => {
            setQtyByKey({});
            setShowSummary(false);
          }}
        >
          تصفير البنود
        </Button>
      </div>

      {showSummary &&
        (cartCount > 0 ? (
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4">
            <div className="text-lg font-bold">ملخص البنود المضافة</div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-white/70">
                  <tr className="border-b border-white/10">
                    <th className="py-2 text-right">البند</th>
                    <th className="py-2 text-center">الكمية</th>
                    <th className="py-2 text-center">الوحدة</th>
                    <th className="py-2 text-left">الإجمالي</th>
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
            لم يتم إضافة أي بند بعد.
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
