// Shared by the signup form and the activation handler. Persist only the local format.
export function normalizeSaudiPhone(value: string): string {
  if (typeof value !== "string") return "";
  const digits = value
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/[\s()\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069-]/g, "");
  const mobile = /^(?:0|(?:\+|00)?966)?(5\d{8})$/.exec(digits);
  return mobile ? "0" + mobile[1] : "";
}

export function estimateLevelLabel(value: string): string {
  switch (value) {
    case "commercial": return "تجاري";
    case "standard": return "قياسي";
    case "luxury": return "فاخر";
    case "bone": return "عظم";
    case "boq": return "حسب البنود والكميات";
    default: return "";
  }
}
