export const services = {
  construction: {
    name: "بناء عظم أو تسليم مفتاح",
    example: "فيلا دورين، مساحة الأرض ٣٠٠ م²، المخططات جاهزة",
  },
  bathroom: {
    name: "ترميم حمامات",
    example: "حمام ٢ × ٣ م، تغيير البلاط والعزل مع نقل المغسلة",
  },
  finishing: {
    name: "تشطيب فلل وشقق",
    example: "شقة على العظم بمساحة ١٥٠ م²، أحتاج تشطيبًا كاملًا",
  },
  renovation: {
    name: "ترميم فلل ومنازل",
    example: "تجديد الدور الأرضي والمطبخ في منزل مسكون",
  },
  gypsum: {
    name: "جبس بورد وأسقف",
    example: "سقف مجلس ٥ × ٦ م مع إضاءة مخفية",
  },
  commercial: {
    name: "تشطيب مكاتب ومحلات",
    example: "مكتب بمساحة ٢٠٠ م²، قواطع وأرضيات وأعمال كهرباء",
  },
  other: {
    name: "أعمال مقاولات أخرى",
    example: "اكتب نوع العمل المطلوب والمقاسات المتاحة",
  },
};

export type Service = keyof typeof services;
export const phone = "966550604837";

export function serviceForPath(pathname: string): Service | undefined {
  const page = pathname.split("/").filter(Boolean).pop() ?? "";
  if (page.includes("bathroom") || page.includes("wet-areas")) return "bathroom";
  if (page.includes("gypsum-board")) return "gypsum";
  if (page.includes("renovation")) return "renovation";
  if (page.includes("finishing") || page.includes("painting-price")) return "finishing";
  if (page.includes("construction") || page.includes("structural-shell")) return "construction";
}

export function quoteUrl(service?: Service, district = "", details = "") {
  const message = [
    "السلام عليكم، تواصلت معكم من موقع بنيان الهرم.",
    service ? `أرغب في عرض سعر لتنفيذ أعمال ${services[service].name}.` : "أرغب في الاستفسار عن تنفيذ مشروع.",
    district.trim() && `الحي: ${district.trim()}`,
    details.trim() && `التفاصيل: ${details.trim()}`,
  ].filter(Boolean).join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

// Use the event command format understood by the site's existing Google tag.
// Do not send customer text, phone, district, query string or the WhatsApp URL.
type TagCommand = (command: string, event: string, parameters: Record<string, string>) => void;

function sendEvent(name: string, params: Record<string, string>) {
  const analytics = window as Window & {
    dataLayer?: unknown[];
    gtag?: TagCommand;
  };
  const data = { ...params, send_to: "G-GS48Y4TN1W", source_page: window.location.pathname };
  if (typeof analytics.gtag === "function") {
    analytics.gtag("event", name, data);
  } else if (analytics.dataLayer) {
    // GTM distinguishes the gtag arguments object from a plain array.
    const command: TagCommand = function () {
      // eslint-disable-next-line prefer-rest-params -- This is the Google tag command protocol.
      analytics.dataLayer?.push(arguments);
    };
    command("event", name, data);
  }
}

export function trackQuoteClick(service: Service | "decor" | undefined, channel: "whatsapp" | "phone") {
  sendEvent("project_quote_click", {
    project_service: service ?? "general",
    contact_channel: channel,
  });
}

export function trackContactSuccess() {
  sendEvent("generate_lead", { contact_channel: "contact_form" });
}
