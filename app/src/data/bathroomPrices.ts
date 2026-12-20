// One source for the published guide and the service-page calculator.
export const bathroomGuideDate = "يونيو 2026";
export const bathroomGuide = "/engineering-insights/cost/bathroom-renovation-cost-riyadh/";
export const bathroomService = "/bathroom-renovation-riyadh/";
export const tuwaiqProjectId = "bathroom-renovation-tuwaiq-riyadh";

export const bathroomLevels = [
  {
    type: "ترميم حمام اقتصادي",
    label: "اقتصادي",
    low: 6000,
    high: 8000,
    openEnded: false,
    note: "مناسب للحمام الصغير أو القياسي مع بلاط وأدوات صحية عملية، ودون تغييرات كبيرة في المواقع.",
  },
  {
    type: "ترميم حمام متوسط",
    label: "متوسط",
    low: 8000,
    high: 11000,
    openEnded: false,
    note: "يشمل غالبًا التكسير والسباكة والعزل وبلاطًا بجودة جيدة وأدوات صحية متوسطة السعر.",
  },
  {
    type: "ترميم حمام بمواصفات أعلى",
    label: "مواصفات أعلى",
    low: 11000,
    high: 18000,
    openEnded: true,
    note: "تختلف التكلفة حسب البلاط وحاجز الدش الزجاجي والرفوف الجدارية والخلاطات والإضاءة وتغيير مواقع السباكة.",
  },
] as const;

export const partialBathroom = {
  type: "تعديل جزئي فقط",
  note: "مثل تغيير كرسي أو مغسلة أو خلاط أو معالجة تهريب محدود. يتحدد السعر بعد معاينة الأعمال المطلوبة.",
};

const format = new Intl.NumberFormat("en-US");

export function bathroomRange(level: (typeof bathroomLevels)[number], count = 1) {
  return `${format.format(level.low * count)} – ${format.format(level.high * count)}${level.openEnded ? "+" : ""}`;
}
