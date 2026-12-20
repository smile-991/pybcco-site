// Shared with the Pages Function so signup and the activation email agree.
export const campaignStart = "2026-12-20T00:00:00+03:00";
export const campaignEnd = "2027-01-31T23:59:59+03:00";
export const campaignLabel = "خصم 3% للمشاريع الجديدة حتى 31 يناير 2027";
export const campaignTerms = "للعملاء الجدد داخل الرياض عند إنشاء حساب قبل طلب عرض السعر. يُعتمد الخصم بعد المعاينة وتحديد نطاق التنفيذ، ويُستثنى منه العمل الصغير جدًا والبنود المسعّرة بسعر خاص.";
export const standardBenefit = "خصم 2% على كامل عقد التشطيب";

export function isCampaignActive(now = Date.now()) {
  return now >= Date.parse(campaignStart) && now < Date.parse(campaignEnd) + 1000;
}
