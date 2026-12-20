// Published estimates for complete villa scopes per m² of total built area.
// The detailed BOQ and decor catalogue have independent, item-specific prices.
export const BONE_RATE = 550;
export const FINISHING_RATES = { commercial: 700, standard: 900, luxury: 1300 } as const;
export const TURNKEY_RATES = {
  commercial: BONE_RATE + FINISHING_RATES.commercial,
  standard: BONE_RATE + FINISHING_RATES.standard,
  luxury: BONE_RATE + FINISHING_RATES.luxury,
} as const;
export const TAX_NOTE = "يتحدّد شمول ضريبة القيمة المضافة في عرض السعر النهائي.";
