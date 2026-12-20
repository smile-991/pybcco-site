import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import SeoHead from "@/components/SeoHead";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { BONE_RATE, FINISHING_RATES, TURNKEY_RATES, TAX_NOTE } from "@/lib/estimateRates";
import { trackQuoteClick } from "@/lib/projectQuote";

type ServiceType = "bone" | "finishing" | "turnkey";
type Level = "commercial" | "standard" | "luxury";
type StreetWidthCategory = "lt15" | "15to30" | "gt30";
type AreaCalculationMode = "land" | "built";

type ActivatedUser = {
  phone: string;
  activatedAt: string;
  hasProject: boolean;
  clientId: string | null;
};

type QuoteRow = {
  title: string;
  quantity: number | string;
  unit: string;
  unitPrice: number;
  total: number;
};

const ACTIVATED_USER_STORAGE_KEY = "pybcco_activated_user";

const ELEVATOR_PRICES: Record<Level, number> = {
  commercial: 70000,
  standard: 85000,
  luxury: 120000,
};

const POOL_FINISHING_PRICES: Record<Level, number> = {
  commercial: 22000,
  standard: 25000,
  luxury: 35000,
};

const ROOF_SEATING_RATES: Record<Level, number> = {
  commercial: 190,
  standard: 250,
  luxury: 320,
};

const BASE_BUILD_RATIO_BY_STREETS: Record<string, number> = {
  "1": 75,
  "2": 70,
  "3": 70,
};

const STREET_WIDTH_ADJUSTMENT: Record<StreetWidthCategory, number> = {
  lt15: 0,
  "15to30": -2,
  gt30: -3,
};

const POOL_AREA_STANDARD = 10; // 2.5 x 4
const ELEVATOR_SHAFT_AREA = 10; // تقديري للعظم

function formatSAR(value: number) {
  return new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("ar-SA", {
    maximumFractionDigits: 2,
  }).format(value);
}

function getLevelLabel(level: Level) {
  if (level === "commercial") return "تجاري";
  if (level === "standard") return "قياسي";
  return "فاخر";
}

function getServiceLabel(serviceType: ServiceType) {
  if (serviceType === "bone") return "عظم";
  if (serviceType === "finishing") return "تشطيب";
  return "تسليم مفتاح";
}

function getStreetWidthLabel(streetWidth: StreetWidthCategory) {
  if (streetWidth === "lt15") return "أقل من 15م";
  if (streetWidth === "15to30") return "بين 15م و 30م";
  return "أكثر من 30م";
}

type CalculatorDraft = {
  serviceType: ServiceType;
  level: Level;
  areaCalculationMode: AreaCalculationMode;
  landArea: string;
  builtUpArea: string;
  streetCount: string;
  streetWidth: StreetWidthCategory;
  buildRatio: string;
  hasBasement: boolean;
  basementRatio: string;
  hasElevator: boolean;
  hasPool: boolean;
  governmentFees: string;
  hasRoofSeating: boolean;
  showResult: boolean;
};

const emptyDraft: CalculatorDraft = {
  serviceType: "turnkey",
  level: "standard",
  areaCalculationMode: "built",
  landArea: "",
  builtUpArea: "",
  streetCount: "1",
  streetWidth: "lt15",
  buildRatio: "75",
  hasBasement: false,
  basementRatio: "60",
  hasElevator: false,
  hasPool: false,
  governmentFees: "",
  hasRoofSeating: false,
  showResult: false,
};

function normalizeDigits(text: string) {
  return text
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/٫/g, ".")
    .replace(/،/g, ",");
}

// Parse decimal commas without inadvertently multiplying a price or an area.
function readDecimal(raw: string) {
  let text = normalizeDigits(raw.trim());
  if (/^\d{1,3}(?:[,٬ ]\d{3})+(?:\.\d{1,2})?$/.test(text)) {
    text = text.replace(/[,٬ ]/g, "");
  } else {
    text = text.replace(",", ".");
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return NaN;
  const value = Number(text);
  return Number.isSafeInteger(Math.round(value * 100)) ? value : NaN;
}

function suggestedRatio(streetCount: string, width: StreetWidthCategory) {
  return String(Math.max(BASE_BUILD_RATIO_BY_STREETS[streetCount] + STREET_WIDTH_ADJUSTMENT[width], 60));
}

function loadDraft(key: string, defaults: CalculatorDraft): CalculatorDraft {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return defaults;
    const data = JSON.parse(raw) as CalculatorDraft;
    if (
      !data || !["turnkey", "bone", "finishing"].includes(data.serviceType) ||
      !["commercial", "standard", "luxury"].includes(data.level) ||
      !["built", "land"].includes(data.areaCalculationMode) ||
      !["1", "2", "3"].includes(data.streetCount) ||
      !["lt15", "15to30", "gt30"].includes(data.streetWidth) ||
      !Object.entries(defaults).every(([field, value]) =>
        typeof data[field as keyof CalculatorDraft] === typeof value)
    ) return defaults;
    return data;
  } catch {
    return defaults;
  }
}

function readActivatedUser(): ActivatedUser | null {
  try {
    const raw = localStorage.getItem(ACTIVATED_USER_STORAGE_KEY);
    const user = raw && JSON.parse(raw);
    return user?.phone ? user : null;
  } catch {
    return null;
  }
}

function revealEstimate(element: HTMLDivElement | null) {
  element?.scrollIntoView({ block: "start", behavior: "instant" });
}

export default function VillaConstructionCostCalculatorRiyadh() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const level = params.get("level");
  const service = params.get("service");
  const initialLevel = level === "commercial" || level === "luxury" ? level : "standard";
  const initialService = service === "bone" || service === "finishing" ? service : "turnkey";
  const defaults: CalculatorDraft = {
    ...emptyDraft,
    serviceType: initialService,
    level: initialLevel,
  };
  // Keep entry points separate so a deep link cannot replace a different project.
  const query = service === initialService
    ? "?service=" + service + (service !== "bone" && level === initialLevel ? "&level=" + level : "")
    : "";
  return <ConstructionCalculator key={query} query={query} defaults={defaults} />;
}

function ConstructionCalculator({ query, defaults }: { query: string; defaults: CalculatorDraft }) {
  const draftKey = "pybcco.construction.v1" + query;
  const title = "حاسبة تكلفة بناء فيلا في الرياض | بنيان الهرم";
  const description =
    "حاسبة تفاعلية لتقدير تكلفة بناء فيلا في الرياض حسب مساحة الأرض وعدد الشوارع وعرض الشارع الرئيسي ونوع الخدمة والبدروم والمصعد والمسبح وجلسات السطح. احصل على عرض سعر تقديري واضح قابل للطباعة والحفظ.";
  const canonical =
    "https://pybcco.com/villa-construction-cost-calculator-riyadh/";

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "هل هذه الحاسبة تعطي سعرًا نهائيًا؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "لا، هذه الحاسبة تعطي تقديرًا أوليًا سريعًا حسب المدخلات المختارة، بينما السعر النهائي يعتمد على المخططات والموقع والمعاينة.",
        },
      },
      {
        "@type": "Question",
        name: "هل الحاسبة تشمل البدروم والمصعد والمسبح؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نعم، يمكن احتساب البدروم والمصعد والمسبح ضمن النتيجة التقديرية حسب الخيارات التي يحددها المستخدم.",
        },
      },
      {
        "@type": "Question",
        name: "هل الحفر يظهر داخل النتيجة؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "نعم، يظهر الحفر كبند مستقل في العظم وتسليم المفتاح، ولا يظهر في التشطيب فقط.",
        },
      },
      {
        "@type": "Question",
        name: "كيف يتم احتساب البدروم في الحاسبة؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "يتم احتساب البدروم بنسبة افتراضية تعادل 60% من مساحة الدور الأرضي مع إمكانية تعديلها حسب المشروع.",
        },
      },
      {
        "@type": "Question",
        name: "كيف يتم احتساب جلسات السطح؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "يتم احتساب جلسات السطح على المساحة المتبقية من السطح بعد خصم مساحة الملحق العلوي، وتختلف قيمة المتر حسب المستوى التجاري أو القياسي أو الفاخر.",
        },
      },
    ],
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "حاسبة تكلفة بناء فيلا في الرياض",
    url: canonical,
  };

  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "حاسبة تكلفة بناء فيلا في الرياض",
    url: canonical,
    applicationCategory: "Calculator",
    operatingSystem: "All",
    description:
      "أداة تفاعلية لحساب تكلفة بناء الفيلا في الرياض حسب مساحة الأرض وعدد الشوارع وعرض الشارع الرئيسي ونوع الخدمة والبدروم والمصعد والمسبح وجلسات السطح.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "SAR",
    },
  };

  const [activatedUser] = useState(readActivatedUser);
  const [draft, setDraft] = useState(() => loadDraft(draftKey, defaults));
  const [isSavingEstimate, setIsSavingEstimate] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const {
    serviceType, level, landArea, areaCalculationMode, builtUpArea,
    streetCount, streetWidth, basementRatio, hasElevator, hasPool,
    governmentFees, showResult,
  } = draft;
  const isBuiltAreaMode = areaCalculationMode === "built";
  const hasBasement = !isBuiltAreaMode && draft.hasBasement;
  const hasRoofSeating = !isBuiltAreaMode && serviceType !== "bone" && draft.hasRoofSeating;

  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      // Browsers can disable storage. The calculator still works in memory.
    }
  }, [draft, draftKey]);

  function edit(changes: Partial<CalculatorDraft>) {
    if (Object.entries(changes).every(([key, value]) => draft[key as keyof CalculatorDraft] === value)) return;
    setDraft(previous => ({ ...previous, ...changes, showResult: false }));
    setSaveMessage("");
  }

  const landAreaNumber = readDecimal(landArea);
  const builtUpAreaNumber = readDecimal(builtUpArea);
  const governmentFeesNumber = governmentFees.trim() ? readDecimal(governmentFees) : 0;
  const buildRatio = readDecimal(draft.buildRatio);
  const basementRatioNumber = readDecimal(basementRatio);
  const areaValue = isBuiltAreaMode ? builtUpAreaNumber : landAreaNumber;
  const areaError = !(areaValue > 0);
  const ratioError = !isBuiltAreaMode && !(buildRatio > 0 && buildRatio <= 100);
  const basementError = hasBasement && !(basementRatioNumber > 0 && basementRatioNumber <= 100);
  const feesError = !Number.isFinite(governmentFeesNumber);
  const inputsValid = !areaError && !ratioError && !basementError && !feesError;

  const groundFloorArea = useMemo(() => {
    if (!inputsValid || isBuiltAreaMode) return 0;
    return landAreaNumber * (buildRatio / 100);
  }, [inputsValid, isBuiltAreaMode, landAreaNumber, buildRatio]);

  const firstFloorArea = groundFloorArea;
  const penthouseArea = groundFloorArea * 0.7;

  const mainBuiltArea = useMemo(() => {
    if (!inputsValid) return 0;
    if (isBuiltAreaMode) return builtUpAreaNumber;
    return groundFloorArea + firstFloorArea + penthouseArea;
  }, [
    inputsValid,
    isBuiltAreaMode,
    builtUpAreaNumber,
    groundFloorArea,
    firstFloorArea,
    penthouseArea,
  ]);

  const roofRemainingArea = useMemo(() => {
    if (isBuiltAreaMode) return 0;
    return Math.max(groundFloorArea - penthouseArea, 0);
  }, [isBuiltAreaMode, groundFloorArea, penthouseArea]);

  const basementArea = useMemo(() => {
    if (!hasBasement) return 0;
    return groundFloorArea * (basementRatioNumber / 100);
  }, [hasBasement, groundFloorArea, basementRatioNumber]);

  const activeRate = useMemo(() => {
    if (serviceType === "bone") return BONE_RATE;
    if (serviceType === "finishing") return FINISHING_RATES[level];
    return TURNKEY_RATES[level];
  }, [serviceType, level]);

  const roofSeatingRate = useMemo(() => {
    if (serviceType === "bone") return 0;
    return ROOF_SEATING_RATES[level];
  }, [serviceType, level]);

  const mainAreaCost = useMemo(() => {
    return mainBuiltArea * activeRate;
  }, [mainBuiltArea, activeRate]);

  const basementCost = useMemo(() => {
    if (!hasBasement) return 0;
    return basementArea * activeRate * 1.5;
  }, [hasBasement, basementArea, activeRate]);

  const excavationCost = useMemo(() => {
    if (serviceType === "finishing") return 0;
    const baseExcavation = mainBuiltArea * 1.7 * 45;

    if (!hasBasement) return baseExcavation;

    return baseExcavation + basementArea * 3.5 * 45;
  }, [serviceType, hasBasement, mainBuiltArea, basementArea]);

  const elevatorCost = useMemo(() => {
    if (!hasElevator) return 0;

    if (serviceType === "bone") {
      return ELEVATOR_SHAFT_AREA * BONE_RATE * 1.5;
    }

    return ELEVATOR_PRICES[level];
  }, [hasElevator, serviceType, level]);

  const poolCost = useMemo(() => {
    if (!hasPool) return 0;

    if (serviceType === "bone") {
      return POOL_AREA_STANDARD * BONE_RATE * 1.5;
    }

    return POOL_FINISHING_PRICES[level];
  }, [hasPool, serviceType, level]);

  const roofSeatingCost = useMemo(() => {
    if (!hasRoofSeating) return 0;
    return roofRemainingArea * roofSeatingRate;
  }, [
    hasRoofSeating,
    roofRemainingArea,
    roofSeatingRate,
  ]);

  const totalCost = useMemo(() => {
    return (
      mainAreaCost +
      basementCost +
      excavationCost +
      elevatorCost +
      poolCost +
      governmentFeesNumber +
      roofSeatingCost
    );
  }, [
    mainAreaCost,
    basementCost,
    excavationCost,
    elevatorCost,
    poolCost,
    governmentFeesNumber,
    roofSeatingCost,
  ]);

  const isValid = inputsValid && Number.isSafeInteger(Math.round(totalCost)) && Math.round(totalCost) > 0;
  const averageCostPerM2 = useMemo(() => {
    const totalBuiltForAverage = mainBuiltArea + basementArea;
    if (totalBuiltForAverage <= 0) return 0;
    return totalCost / totalBuiltForAverage;
  }, [totalCost, mainBuiltArea, basementArea]);

  const serviceLabel = getServiceLabel(serviceType);
  const levelLabel = getLevelLabel(level);
  const streetWidthLabel = getStreetWidthLabel(streetWidth);
  const areaCalculationLabel = isBuiltAreaMode
    ? "حسب إجمالي مسطحات البناء"
    : "حسب مساحة الأرض";

  const detailedCalculatorLink = "/villa-finishing-price-riyadh/";

  const whatsappText = encodeURIComponent(
    `السلام عليكم، أود طلب عرض سعر لتنفيذ مشروع فيلا بناءً على تقدير حاسبة بنيان الهرم.\n` +
      `نوع الخدمة: ${serviceLabel}\n` +
      `${serviceType !== "bone" ? `المستوى: ${levelLabel}\n` : ""}` +
      `طريقة حساب المساحة: ${areaCalculationLabel}\n` +
      `${
        isBuiltAreaMode
          ? `إجمالي مسطحات البناء: ${formatNumber(mainBuiltArea)} م²\n`
          : `مساحة الأرض: ${formatNumber(landAreaNumber)} م²\n` +
            `عدد الشوارع: ${streetCount}\n` +
            `عرض الشارع الرئيسي: ${streetWidthLabel}\n` +
            `نسبة البناء التقديرية: ${formatNumber(buildRatio)}%\n` +
            `مسطحات البناء دون البدروم: ${formatNumber(mainBuiltArea)} م²\n`
      }` +
      `${
        hasBasement
          ? `مساحة البدروم: ${formatNumber(basementArea)} م²\n`
          : ""
      }` +
      `${
        hasRoofSeating
          ? `مساحة جلسات السطح: ${formatNumber(roofRemainingArea)} م²\n`
          : ""
      }` +
      (hasElevator ? `${serviceType === "bone" ? "بيت المصعد" : "توريد وتركيب المصعد"} ضمن الأعمال.\n` : "") +
      (hasPool ? `${serviceType === "bone" ? "هيكل المسبح الخرساني" : "مسبح قياسي"} ضمن الأعمال.\n` : "") +
      (governmentFeesNumber > 0 ? `رسوم حكومية ضمن التقدير: ${formatSAR(governmentFeesNumber)} ريال\n` : "") +
      `الإجمالي التقديري: ${formatSAR(totalCost)} ريال\n` +
      `${TAX_NOTE}\n` +
      `رابط الحاسبة: ${canonical}`
  );

  const waLink = `https://wa.me/966550604837?text=${whatsappText}`;

  const quoteRows = useMemo(() => {
    const rows: QuoteRow[] = [];

    if (serviceType === "bone") {
      rows.push({
        title: isBuiltAreaMode ? "أعمال العظم حسب إجمالي المسطحات" : "أعمال العظم",
        quantity: mainBuiltArea,
        unit: "م²",
        unitPrice: BONE_RATE,
        total: mainBuiltArea * BONE_RATE,
      });
    }

    if (serviceType === "finishing") {
      rows.push({
        title: isBuiltAreaMode
          ? `أعمال التشطيب حسب إجمالي المسطحات (${levelLabel})`
          : `أعمال التشطيب (${levelLabel})`,
        quantity: mainBuiltArea,
        unit: "م²",
        unitPrice: FINISHING_RATES[level],
        total: mainAreaCost,
      });
    }

    if (serviceType === "turnkey") {
      rows.push({
        title: isBuiltAreaMode
          ? `تسليم مفتاح حسب إجمالي المسطحات (${levelLabel})`
          : `تسليم مفتاح (${levelLabel})`,
        quantity: mainBuiltArea,
        unit: "م²",
        unitPrice: TURNKEY_RATES[level],
        total: mainAreaCost,
      });
    }

    if (serviceType !== "finishing") {
      const excavationQty = hasBasement
        ? mainBuiltArea * 1.7 + basementArea * 3.5
        : mainBuiltArea * 1.7;

      rows.push({
        title: "أعمال الحفر التقديرية",
        quantity: excavationQty,
        unit: "م³",
        unitPrice: 45,
        total: excavationCost,
      });
    }

    if (hasBasement) {
      rows.push({
        title: "أعمال البدروم",
        quantity: basementArea,
        unit: "م²",
        unitPrice: activeRate * 1.5,
        total: basementCost,
      });
    }

    if (hasElevator) {
      rows.push({
        title: serviceType === "bone" ? "بيت المصعد" : "توريد وتركيب المصعد",
        quantity: 1,
        unit: "بند",
        unitPrice: elevatorCost,
        total: elevatorCost,
      });
    }

    if (hasPool) {
      rows.push({
        title: serviceType === "bone" ? "مسبح خرساني قياسي" : "مسبح قياسي",
        quantity: 1,
        unit: "بند",
        unitPrice: poolCost,
        total: poolCost,
      });
    }

    if (hasRoofSeating) {
      rows.push({
        title: `تشطيب جلسات السطح (${levelLabel})`,
        quantity: roofRemainingArea,
        unit: "م²",
        unitPrice: roofSeatingRate,
        total: roofSeatingCost,
      });
    }

    if (governmentFeesNumber > 0) {
      rows.push({
        title: "أوراق حكومية ورسوم تقديرية",
        quantity: 1,
        unit: "بند",
        unitPrice: governmentFeesNumber,
        total: governmentFeesNumber,
      });
    }

    return rows;
  }, [
    serviceType,
    level,
    levelLabel,
    isBuiltAreaMode,
    mainBuiltArea,
    mainAreaCost,
    excavationCost,
    hasBasement,
    basementArea,
    basementCost,
    hasElevator,
    elevatorCost,
    hasPool,
    poolCost,
    hasRoofSeating,
    roofRemainingArea,
    roofSeatingRate,
    roofSeatingCost,
    governmentFeesNumber,
    activeRate,
  ]);

  const baseTotalForSave = useMemo(() => {
    return mainAreaCost + basementCost;
  }, [mainAreaCost, basementCost]);

  const extrasTotalForSave = useMemo(() => {
    return (
      excavationCost +
      elevatorCost +
      poolCost +
      governmentFeesNumber +
      roofSeatingCost
    );
  }, [
    excavationCost,
    elevatorCost,
    poolCost,
    governmentFeesNumber,
    roofSeatingCost,
  ]);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveEstimate = async () => {
    if (!activatedUser?.phone) {
      setSaveMessage("يجب إنشاء حساب أو تسجيله أولًا حتى يتم حفظ التقدير.");
      return;
    }

    try {
      setIsSavingEstimate(true);
      setSaveMessage("");

      const items_json = quoteRows.map((row) => ({
        title: row.title,
        quantity:
          typeof row.quantity === "number"
            ? Number(row.quantity.toFixed(2))
            : row.quantity,
        unit: row.unit,
        total: row.total,
      }));

      const response = await fetch("/api/save-calculator-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: activatedUser.phone,
          work_type: serviceType,
          area: Number((mainBuiltArea + basementArea).toFixed(2)),
          finishing_level: serviceType === "bone" ? "bone" : level,
          base_total: Math.round(baseTotalForSave),
          extras_total: Math.round(extrasTotalForSave),
          grand_total: Math.round(totalCost),
          estimated_cost: Math.round(totalCost),
          items_json,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error || "تعذر حفظ التقدير داخل الحساب في الوقت الحالي."
        );
      }

      setSaveMessage("تم حفظ التقدير داخل حسابك بنجاح.");
    } catch (error) {
      setSaveMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء حفظ التقدير."
      );
    } finally {
      setIsSavingEstimate(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white" dir="rtl">
      <SeoHead
        title={title}
        description={description}
        canonical={canonical}
        ogImage="https://pybcco.com/images/VillaFinishingPriceRiyadh.webp"
        jsonLd={[webPageSchema, webApplicationSchema, faqSchema]}
      />

      {showResult && isValid && (
        <style>{`
          @page { size: A4; margin: 7mm; }
          @media print {
            body > :not(#quote-pdf) { display: none !important; }
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
            #quote-pdf { display: block !important; width: 100%; }
            #quote-pdf table th, #quote-pdf table td { padding-block: 4px; }
            #quote-pdf .print-page-break-avoid { break-inside: avoid; }
          }
        `}</style>
      )}

      <section className="relative flex items-center justify-center overflow-hidden pb-12 pt-28 sm:pb-16 sm:pt-32">
        <img
          src="/images/VillaFinishingPriceRiyadh.webp"
          alt="حاسبة تكلفة بناء فيلا في الرياض – بنيان الهرم للمقاولات"
          className="absolute inset-0 w-full h-full object-cover scale-105"
          loading="eager"
        />
        <div className="absolute inset-0 bg-black/75" />
        <div
          className="absolute inset-0 opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at top, rgba(245, 158, 11, 0.25), transparent 60%)",
          }}
        />

        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gold">
            حاسبة تكلفة بناء فيلا في الرياض
          </h1>

          <p className="mt-6 text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            حاسبة تفاعلية سريعة لحساب تكلفة البناء التقديرية حسب مساحة الأرض وعدد
            الشوارع وعرض الشارع الرئيسي ونوع الخدمة والبدروم والمصعد والمسبح
            وجلسات السطح.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-white/80">
            <div className="bg-black/40 border border-white/10 rounded-lg px-4 py-2">
              ✔ حساب تقديري خلال ثوانٍ
            </div>

            <div className="bg-black/40 border border-white/10 rounded-lg px-4 py-2">
              إضافات اختيارية للمصعد والمسبح والبدروم
            </div>

            <div className="bg-black/40 border border-white/10 rounded-lg px-4 py-2">
              ✔ مناسب لمشاريع الفلل في الرياض
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              className="bg-gold text-black font-bold px-8 py-6 text-lg"
              onClick={() => {
                const el = document.getElementById("calc");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            >
              ابدأ حساب تكلفة مشروعك
            </Button>

            <Button
              className="bg-white/10 border border-white/15 text-white font-bold px-8 py-6 text-lg hover:bg-white/15"
              onClick={() => {
                trackQuoteClick(serviceType === "finishing" ? "finishing" : "construction", "phone");
                window.location.href = "tel:+966550604837";
              }}
            >
              اتصال مباشر
            </Button>
          </div>
        </div>
      </section>

      <section id="calc" className="container mx-auto scroll-mt-16 px-4 py-10">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 md:p-7 no-print">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold">
                احسب <span className="text-gold">تكلفة المشروع التقريبية</span>
              </h2>

              <p className="mt-3 text-white/70 max-w-3xl mx-auto">
                اختر الخدمة والمساحة للحصول على تقدير يمكنك طباعته أو مراجعته معنا عبر واتساب.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-black/30 p-3 md:col-span-2">
                <div className="text-sm text-white/70 mb-2">نوع الخدمة</div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    aria-pressed={serviceType === "bone"}
                    onClick={() => edit({ serviceType: "bone" })}
                    className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                      serviceType === "bone"
                        ? "border-gold bg-gold/15 text-gold"
                        : "border-white/10 bg-transparent hover:bg-white/5"
                    }`}
                  >
                    عظم
                  </button>

                  <button
                    type="button"
                    aria-pressed={serviceType === "finishing"}
                    onClick={() => edit({ serviceType: "finishing" })}
                    className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                      serviceType === "finishing"
                        ? "border-gold bg-gold/15 text-gold"
                        : "border-white/10 bg-transparent hover:bg-white/5"
                    }`}
                  >
                    تشطيب
                  </button>

                  <button
                    type="button"
                    aria-pressed={serviceType === "turnkey"}
                    onClick={() => edit({ serviceType: "turnkey" })}
                    className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                      serviceType === "turnkey"
                        ? "border-gold bg-gold/15 text-gold"
                        : "border-white/10 bg-transparent hover:bg-white/5"
                    }`}
                  >
                    تسليم مفتاح
                  </button>
                </div>
              </div>

              {serviceType !== "bone" && (
                <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                  <div className="text-sm text-white/70 mb-2">المستوى</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      aria-pressed={level === "commercial"}
                      onClick={() => edit({ level: "commercial" })}
                      className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                        level === "commercial"
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-white/10 bg-transparent hover:bg-white/5"
                      }`}
                    >
                      تجاري
                    </button>

                    <button
                      type="button"
                      aria-pressed={level === "standard"}
                      onClick={() => edit({ level: "standard" })}
                      className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                        level === "standard"
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-white/10 bg-transparent hover:bg-white/5"
                      }`}
                    >
                      قياسي
                    </button>

                    <button
                      type="button"
                      aria-pressed={level === "luxury"}
                      onClick={() => edit({ level: "luxury" })}
                      className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                        level === "luxury"
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-white/10 bg-transparent hover:bg-white/5"
                      }`}
                    >
                      فاخر
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-gold/20 bg-gold/5 p-4 md:col-span-2">
                  <div className="text-sm text-white/75 mb-2">
                    طريقة حساب المساحة المعتمدة
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={areaCalculationMode === "built"}
                      onClick={() => edit({ areaCalculationMode: "built" })}
                      className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                        isBuiltAreaMode
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-white/10 bg-transparent hover:bg-white/5"
                      }`}
                    >
                      حسب إجمالي مسطحات البناء
                    </button>

                    <button
                      type="button"
                      aria-pressed={areaCalculationMode === "land"}
                      onClick={() => edit({ areaCalculationMode: "land" })}
                      className={`rounded-lg px-1 py-3 text-sm border sm:px-3 ${
                        !isBuiltAreaMode
                          ? "border-gold bg-gold/15 text-gold"
                          : "border-white/10 bg-transparent hover:bg-white/5"
                      }`}
                    >
                      حسب مساحة الأرض
                    </button>
                  </div>

                  <div className="mt-3 text-xs text-white/65 leading-6">
                    {isBuiltAreaMode
                      ? "اجمع مسطحات الأدوار والملحق وفق مخططك. إذا كانت المساحات 100 و100 و50 م²، فاكتب 250."
                      : "يفترض التقدير دورين متساويين وملحقًا بمساحة 70٪ من الدور الأرضي. اختر إجمالي المسطحات إذا كان مخططك مختلفًا."}
                  </div>
                </div>

              {isBuiltAreaMode ? (
                <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                  <div className="text-sm text-white/70 mb-2">
                    إجمالي مسطحات البناء المعتمدة (م²)
                  </div>
                  <input
                    value={builtUpArea}
                    aria-label="إجمالي مسطحات البناء بالمتر المربع"
                    aria-invalid={areaError}
                    maxLength={21}
                    onChange={e => edit({ builtUpArea: normalizeDigits(e.target.value) })}
                    inputMode="decimal"
                    placeholder="مثال: 250"
                    className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                  />
                  <div className="mt-2 text-xs text-white/55 leading-6">
                    يُطبّق سعر المتر نفسه على كامل المسطحات. لتسعير البدروم أو جلسات السطح على حدة اختر الحساب حسب مساحة الأرض.
                  </div>
                </div>
              ) : (
                <>
              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="text-sm text-white/70 mb-2">مساحة الأرض (م²)</div>
                <input
                  value={landArea}
                  aria-label="مساحة الأرض بالمتر المربع"
                  aria-invalid={areaError}
                  maxLength={21}
                  onChange={e => edit({ landArea: normalizeDigits(e.target.value) })}
                  inputMode="decimal"
                  placeholder="مثال: 500"
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="text-sm text-white/70 mb-2">عدد الشوارع</div>
                <select
                  value={streetCount}
                  onChange={e => edit({ streetCount: e.target.value, buildRatio: suggestedRatio(e.target.value, streetWidth) })}
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                >
                  <option value="1">شارع واحد</option>
                  <option value="2">شارعين</option>
                  <option value="3">ثلاثة شوارع</option>
                </select>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="text-sm text-white/70 mb-2">
                  عرض الشارع الرئيسي
                </div>
                <select
                  value={streetWidth}
                  onChange={e => edit({ streetWidth: e.target.value as StreetWidthCategory, buildRatio: suggestedRatio(streetCount, e.target.value as StreetWidthCategory) })}
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                >
                  <option value="lt15">أقل من 15م</option>
                  <option value="15to30">بين 15م و 30م</option>
                  <option value="gt30">أكثر من 30م</option>
                </select>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="text-sm text-white/70 mb-2">
                  نسبة البناء التقديرية (%)
                </div>
                <input
                  value={draft.buildRatio}
                  aria-label="نسبة البناء التقديرية"
                  aria-invalid={ratioError}
                  maxLength={21}
                  onChange={e => edit({ buildRatio: normalizeDigits(e.target.value) })}
                  inputMode="decimal"
                  placeholder="مثال: 75"
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30 text-white/90"
                />
                <div className="mt-2 text-xs text-white/55 leading-6">
                  تُحسب تلقائيًا حسب عدد الشوارع وعرض الشارع الرئيسي بافتراض أن
                  الأرض مربعة، ويمكنك تعديلها يدويًا حسب المخططات أو الرخصة.
                </div>
              </div>
                </>
              )}

              <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                <div className="text-sm text-white/70 mb-2">
                  الأوراق الحكومية (اختياري)
                </div>
                <input
                  value={governmentFees}
                  aria-label="الرسوم الحكومية بالريال"
                  aria-invalid={feesError}
                  maxLength={21}
                  onChange={e => edit({ governmentFees: normalizeDigits(e.target.value) })}
                  inputMode="decimal"
                  placeholder="مثال: 12000"
                  className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                <div className="text-sm text-white/70 mb-3">إضافات المشروع عند الطلب</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {!isBuiltAreaMode && (
                    <label className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-4 py-3">
                      <span>يوجد بدروم</span>
                      <input
                        type="checkbox"
                        checked={hasBasement}
                        onChange={e => edit({ hasBasement: e.target.checked })}
                      />
                    </label>
                  )}

                  <label className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-4 py-3">
                    <span>{serviceType === "bone" ? "بيت المصعد" : "توريد وتركيب المصعد"}</span>
                    <input
                      type="checkbox"
                      checked={hasElevator}
                      onChange={e => edit({ hasElevator: e.target.checked })}
                    />
                  </label>

                  <label className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-4 py-3">
                    <span>{serviceType === "bone" ? "هيكل مسبح خرساني" : "مسبح قياسي"} (2.5 × 4 م)</span>
                    <input
                      type="checkbox"
                      checked={hasPool}
                      onChange={e => edit({ hasPool: e.target.checked })}
                    />
                  </label>

                  {serviceType !== "bone" && !isBuiltAreaMode && (
                    <label className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-4 py-3">
                      <span>تشطيب جلسات سطح</span>
                      <input
                        type="checkbox"
                        checked={hasRoofSeating}
                        onChange={e => edit({ hasRoofSeating: e.target.checked })}
                      />
                    </label>
                  )}
                </div>

                {hasBasement && (
                  <div className="mt-4">
                    <div className="text-sm text-white/70 mb-2">
                      نسبة البدروم من مساحة الأرضي (%)
                    </div>
                    <input
                      value={basementRatio}
                      aria-label="نسبة البدروم"
                      aria-invalid={basementError}
                      maxLength={21}
                      onChange={e => edit({ basementRatio: normalizeDigits(e.target.value) })}
                      inputMode="decimal"
                      className="w-full rounded-lg bg-black/40 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
                    />
                  </div>
                )}

                {hasRoofSeating && (
                  <div className="mt-4 rounded-xl border border-gold/20 bg-gold/5 p-4 text-sm text-white/80 leading-7">
                    سيتم احتساب جلسات السطح تلقائيًا على المساحة المتبقية من
                    السطح بعد خصم مساحة الملحق العلوي:
                    <span className="block mt-2 text-gold font-bold">
                      مساحة السطح المتبقية = مساحة الدور الأرضي - مساحة الملحق
                      العلوي = {formatNumber(roofRemainingArea)} م²
                    </span>
                    <span className="block mt-1">
                      سعر المتر الحالي حسب المستوى المختار:{" "}
                      {formatSAR(roofSeatingRate)} ريال / م²
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div aria-live="polite" className="mt-4 space-y-1 text-sm text-amber-200">
              {areaError && (isBuiltAreaMode ? builtUpArea : landArea) && (
                <p>أدخل مساحة أكبر من الصفر، مع منزلتين عشريتين على الأكثر.</p>
              )}
              {ratioError && <p>أدخل نسبة بناء أكبر من صفر وحتى 100٪.</p>}
              {basementError && <p>أدخل نسبة بدروم أكبر من صفر وحتى 100٪ أو ألغِ اختيار البدروم.</p>}
              {feesError && <p>أدخل رسومًا صحيحة بالريال أو اترك الحقل فارغًا.</p>}
              {inputsValid && !isValid && <p>تحقق من المساحات والنسب المدخلة قبل متابعة التسعير.</p>}
            </div>
            <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <Button
                className="w-full md:w-auto bg-gold text-black font-bold"
                onClick={() => setDraft({ ...draft, showResult: true })}
                disabled={!isValid}
              >
                احسب التكلفة التقديرية
              </Button>

              <button type="button" className="min-h-11 px-2 text-sm text-white/85 underline underline-offset-4"
                onClick={() => { setDraft(defaults); setSaveMessage(""); }}>
                تصفير الحاسبة
              </button>
              <div className="text-xs leading-6 text-white/75">
                {serviceType === "finishing"
                  ? "تقدير التشطيب لا يشمل العظم والحفر."
                  : "الحفر بند تقديري مستقل، وتُراجع كميته وفق المخططات والمناسيب."}
              </div>
            </div>
          </div>

          {showResult && isValid && (
            <>
              <div
                id="estimate"
                ref={revealEstimate}
                className="scroll-mt-20 rounded-2xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 no-print"
              >
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div>
                    <div className="text-sm text-white/70">
                      الملخص التقديري للمشروع
                    </div>
                    <div className="mt-2 text-3xl md:text-4xl font-extrabold">
                      {formatSAR(totalCost)}{" "}
                      <span className="text-lg font-semibold text-white/80">
                        ريال
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-white/85">{TAX_NOTE}</p>
                  </div>

                  <div className="max-w-md">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackQuoteClick(serviceType === "finishing" ? "finishing" : "construction", "whatsapp")}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-gold px-4 py-3 text-center font-extrabold text-black hover:opacity-90 transition"
                    >
                      اطلب عرض سعر للتنفيذ عبر واتساب
                    </a>
                    <p className="mt-2 text-sm text-white/75 leading-6">
                      ستفتح رسالة بتفاصيل الحسبة. أضف اسم الحي وأرفق المخططات إن توفرت لنسعّر الأعمال المطلوبة.
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                    <div className="text-white/60">طريقة حساب المساحة</div>
                    <div className="mt-1 font-bold text-gold">
                      {areaCalculationLabel}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="text-white/60">نوع الخدمة</div>
                    <div className="mt-1 font-bold">{serviceLabel}</div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="text-white/60">المستوى</div>
                    <div className="mt-1 font-bold">
                      {serviceType === "bone" ? "عظم" : levelLabel}
                    </div>
                  </div>

                  {!isBuiltAreaMode && (
                    <>
                      <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                        <div className="text-white/60">عدد الشوارع</div>
                        <div className="mt-1 font-bold">{streetCount}</div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                        <div className="text-white/60">عرض الشارع الرئيسي</div>
                        <div className="mt-1 font-bold">{streetWidthLabel}</div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                        <div className="text-white/60">نسبة البناء التقديرية</div>
                        <div className="mt-1 font-bold text-gold">
                          {formatNumber(buildRatio)}%
                        </div>
                      </div>
                    </>
                  )}

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="text-white/60">
                      {isBuiltAreaMode
                        ? "إجمالي مسطحات البناء"
                        : "مساحة البناء الكلية"}
                    </div>
                    <div className="mt-1 font-bold text-gold">
                      {formatNumber(mainBuiltArea + basementArea)} م²
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4 md:col-span-2">
                    <div className="text-white/60">متوسط تكلفة المتر مع الإضافات المختارة</div>
                    <div className="mt-1 font-bold">
                      {formatSAR(averageCostPerM2)} ريال / م²
                    </div>
                  </div>
                </div>

                <dl className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/25 px-4 md:hidden">
                  {quoteRows.map(row => (
                    <div key={row.title} className="py-4">
                      <dt className="font-bold leading-7">{row.title}</dt>
                      <dd className="mt-1 text-sm leading-6 text-white/75">
                        {typeof row.quantity === "number" ? formatNumber(row.quantity) : row.quantity} {row.unit}
                        {" × "}{formatSAR(row.unitPrice)} ريال
                      </dd>
                      <dd className="mt-1 font-bold text-gold">{formatSAR(row.total)} ريال</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-white/10 bg-black/25 md:block">
                  <table className="w-full min-w-[760px] text-sm">
                    <thead>
                      <tr className="bg-white/5">
                        <th className="px-4 py-3 text-right">#</th>
                        <th className="px-4 py-3 text-right">البند</th>
                        <th className="px-4 py-3 text-center">الكمية</th>
                        <th className="px-4 py-3 text-center">الوحدة</th>
                        <th className="px-4 py-3 text-center">سعر الوحدة</th>
                        <th className="px-4 py-3 text-center">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quoteRows.map((row, index) => (
                        <tr
                          key={`${row.title}-${index}`}
                          className="border-t border-white/10"
                        >
                          <td className="px-4 py-3 text-right">{index + 1}</td>
                          <td className="px-4 py-3 text-right">{row.title}</td>
                          <td className="px-4 py-3 text-center">
                            {typeof row.quantity === "number"
                              ? formatNumber(row.quantity)
                              : row.quantity}
                          </td>
                          <td className="px-4 py-3 text-center">{row.unit}</td>
                          <td className="px-4 py-3 text-center">
                            {formatSAR(row.unitPrice)} ريال
                          </td>
                          <td className="px-4 py-3 text-center font-bold text-gold">
                            {formatSAR(row.total)} ريال
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="font-bold text-gold mb-3">
                      المساحات المعتمدة
                    </div>
                    <div className="space-y-2 text-sm text-white/80">
                      <div>طريقة الحساب: {areaCalculationLabel}</div>
                      {isBuiltAreaMode ? (
                        <div>
                          إجمالي مسطحات البناء: {formatNumber(mainBuiltArea)} م²
                        </div>
                      ) : (
                        <>
                          <div>
                            الدور الأرضي: {formatNumber(groundFloorArea)} م²
                          </div>
                          <div>الدور الأول: {formatNumber(firstFloorArea)} م²</div>
                          <div>
                            الملحق العلوي: {formatNumber(penthouseArea)} م²
                          </div>
                          {hasBasement && (
                            <div>البدروم: {formatNumber(basementArea)} م²</div>
                          )}
                          {hasRoofSeating && (
                            <div>
                              جلسات السطح: {formatNumber(roofRemainingArea)} م²
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <div className="font-bold text-gold mb-3">الإجمالي</div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/75">الإجمالي التقديري</span>
                      <span className="font-extrabold text-2xl text-gold">
                        {formatSAR(totalCost)} ريال
                      </span>
                    </div>
                    <div className="mt-3 text-sm text-white/70">
                      متوسط تكلفة المتر: {formatSAR(averageCostPerM2)} ريال / م²
                    </div>
                    <p className="mt-3 text-sm leading-7 text-white/80">
                      التقدير للأعمال المحددة أعلاه. يُعتمد السعر بعد مراجعة المخططات والموقع والكميات.
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-gold/30 bg-gold/10 p-5 md:p-6">
                  <div className="text-xl md:text-2xl font-extrabold text-gold">
                    حفظ التقدير وطباعته
                  </div>

                  <p className="mt-2 text-sm md:text-base text-white/85 leading-8">
                    يمكنك طباعة التقدير مباشرة أو حفظه في حسابك للرجوع إليه لاحقًا.
                  </p>

                  <div className="mt-4 flex flex-col md:flex-row gap-3">
                    {activatedUser?.phone ? (
                      <Button
                        className="bg-gold text-black font-extrabold"
                        onClick={handleSaveEstimate}
                        disabled={isSavingEstimate}
                      >
                        {isSavingEstimate
                          ? "جارٍ حفظ التقدير..."
                          : "حفظ التقدير داخل حسابي"}
                      </Button>
                    ) : (
                      <Link
                        to="/create-account/"
                        state={{
                          source: "construction",
                          work_type: serviceType,
                          area: Number((mainBuiltArea + basementArea).toFixed(2)),
                          finishing_level: serviceType === "bone" ? "bone" : level,
                          estimated_cost: Math.round(totalCost),
                          returnTo: "/villa-construction-cost-calculator-riyadh/" + query + "#estimate",
                        }}
                        className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-extrabold text-black hover:opacity-90 transition"
                      >
                        إنشاء حساب لحفظ التقدير
                      </Link>
                    )}

                    <Button
                      className="bg-white/10 border border-white/15 text-white font-bold hover:bg-white/15"
                      onClick={handlePrint}
                    >
                      طباعة PDF
                    </Button>

                    <Link
                      to={detailedCalculatorLink}
                      className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 transition"
                    >
                      لمعرفة الأسعار التفصيلية للبنود اضغط هنا
                    </Link>
                  </div>

                  {saveMessage && (
                    <div className="mt-4 text-sm font-medium text-white/90">
                      {saveMessage}
                    </div>
                  )}
                </div>
              </div>

              {createPortal(
              <div id="quote-pdf" dir="rtl" className="hidden">
                <div className="w-full bg-white text-[#111] p-2 text-[10px] leading-4">
                  <div className="flex items-start justify-between gap-4 print-page-break-avoid">
                    <div className="text-right flex-1">
                      <h1 className="text-[22px] font-extrabold leading-tight">
                        عرض سعر تقديري
                      </h1>
                      <div className="mt-1 text-[12px] text-[#555]">
                        بنيان الهرم للمقاولات
                      </div>
                      <div className="mt-1 text-[11px] text-[#444]">
                        التاريخ: {new Date().toLocaleDateString("ar-SA")}
                      </div>
                      <div className="text-[11px] text-[#444]">الموقع: الرياض</div>
                      <div className="text-[11px] text-[#444]">
                        الموقع الإلكتروني: pybcco.com
                      </div>
                      <div className="text-[11px] text-[#444]">
                        الجوال: 0550604837
                      </div>
                    </div>

                    <div className="shrink-0">
                      <img
                        src="/favicon.webp"
                        alt="شعار بنيان الهرم للمقاولات"
                        className="w-[64px] h-[64px] object-contain"
                      />
                    </div>
                  </div>

                  <div className="mt-3 border-t-2 border-[#d4a017]" />

                  <div className="mt-3 grid grid-cols-2 gap-2 print-page-break-avoid">
                    <div className="border border-[#ddd] rounded-lg p-2">
                      <div className="text-[#777] text-[10px]">نوع الخدمة</div>
                      <div className="font-bold text-[13px] mt-1">
                        {serviceLabel}
                      </div>
                    </div>

                    <div className="border border-[#ddd] rounded-lg p-2">
                      <div className="text-[#777] text-[10px]">المستوى</div>
                      <div className="font-bold text-[13px] mt-1">
                        {serviceType === "bone" ? "عظم" : levelLabel}
                      </div>
                    </div>

                    <div className="border border-[#ddd] rounded-lg p-2">
                      <div className="text-[#777] text-[10px]">
                        طريقة حساب المساحة
                      </div>
                      <div className="font-bold text-[13px] mt-1">
                        {areaCalculationLabel}
                      </div>
                    </div>

                    {isBuiltAreaMode ? (
                      <div className="border border-[#ddd] rounded-lg p-2">
                        <div className="text-[#777] text-[10px]">
                          إجمالي مسطحات البناء
                        </div>
                        <div className="font-bold text-[13px] mt-1">
                          {formatNumber(mainBuiltArea)} م²
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="border border-[#ddd] rounded-lg p-2">
                          <div className="text-[#777] text-[10px]">مساحة الأرض</div>
                          <div className="font-bold text-[13px] mt-1">
                            {formatNumber(landAreaNumber)} م²
                          </div>
                        </div>

                        <div className="border border-[#ddd] rounded-lg p-2">
                          <div className="text-[#777] text-[10px]">عدد الشوارع</div>
                          <div className="font-bold text-[13px] mt-1">
                            {streetCount}
                          </div>
                        </div>

                        <div className="border border-[#ddd] rounded-lg p-2">
                          <div className="text-[#777] text-[10px]">
                            عرض الشارع الرئيسي
                          </div>
                          <div className="font-bold text-[13px] mt-1">
                            {streetWidthLabel}
                          </div>
                        </div>

                        <div className="border border-[#ddd] rounded-lg p-2">
                          <div className="text-[#777] text-[10px]">
                            نسبة البناء التقديرية
                          </div>
                          <div className="font-bold text-[13px] mt-1">
                            {formatNumber(buildRatio)}%
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-3 print-page-break-avoid">
                    <table className="w-full border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-[#f7f7f7]">
                          <th className="border border-[#222] px-2 py-1.5 text-right">
                            #
                          </th>
                          <th className="border border-[#222] px-2 py-1.5 text-right">
                            البند
                          </th>
                          <th className="border border-[#222] px-2 py-1.5 text-center">
                            الكمية
                          </th>
                          <th className="border border-[#222] px-2 py-1.5 text-center">
                            الوحدة
                          </th>
                          <th className="border border-[#222] px-2 py-1.5 text-center">
                            سعر الوحدة
                          </th>
                          <th className="border border-[#222] px-2 py-1.5 text-center">
                            الإجمالي
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {quoteRows.map((row, index) => (
                          <tr key={`${row.title}-${index}`}>
                            <td className="border border-[#bbb] px-2 py-1.5 text-right">
                              {index + 1}
                            </td>
                            <td className="border border-[#bbb] px-2 py-1.5 text-right">
                              {row.title}
                            </td>
                            <td className="border border-[#bbb] px-2 py-1.5 text-center">
                              {typeof row.quantity === "number"
                                ? formatNumber(row.quantity)
                                : row.quantity}
                            </td>
                            <td className="border border-[#bbb] px-2 py-1.5 text-center">
                              {row.unit}
                            </td>
                            <td className="border border-[#bbb] px-2 py-1.5 text-center">
                              {formatSAR(row.unitPrice)} ريال
                            </td>
                            <td className="border border-[#bbb] px-2 py-1.5 text-center font-bold">
                              {formatSAR(row.total)} ريال
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 print-page-break-avoid">
                    <div className="border border-[#ddd] rounded-lg p-2.5">
                      <div className="font-bold text-[12px] mb-1.5">
                        المساحات المعتمدة
                      </div>
                      <div>طريقة الحساب: {areaCalculationLabel}</div>
                      {isBuiltAreaMode ? (
                        <div className="mt-1.5 font-bold text-[#d4a017]">
                          إجمالي مسطحات البناء: {formatNumber(mainBuiltArea)} م²
                        </div>
                      ) : (
                        <>
                          <div>
                            الدور الأرضي: {formatNumber(groundFloorArea)} م²
                          </div>
                          <div>الدور الأول: {formatNumber(firstFloorArea)} م²</div>
                          <div>
                            الملحق العلوي: {formatNumber(penthouseArea)} م²
                          </div>
                          {hasBasement && (
                            <div>البدروم: {formatNumber(basementArea)} م²</div>
                          )}
                          {hasRoofSeating && (
                            <div>
                              جلسات السطح: {formatNumber(roofRemainingArea)} م²
                            </div>
                          )}
                          <div className="mt-1.5 font-bold text-[#d4a017]">
                            مساحة البناء الكلية: {formatNumber(mainBuiltArea + basementArea)} م²
                          </div>
                        </>
                      )}
                    </div>

                    <div className="border border-[#ddd] rounded-lg p-2.5">
                      <div className="font-bold text-[12px] mb-1.5">الإجمالي</div>
                      <div className="flex items-center justify-between gap-2">
                        <span>الإجمالي التقديري</span>
                        <span className="font-extrabold text-[16px] text-[#d4a017]">
                          {formatSAR(totalCost)} ريال
                        </span>
                      </div>
                      <div className="mt-2 text-[10px] text-[#555]">
                        متوسط تكلفة المتر: {formatSAR(averageCostPerM2)} ريال / م²
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 border border-[#e6d28a] rounded-lg p-3 text-[10px] text-[#444] print-page-break-avoid">
                    <div className="font-bold text-[12px] mb-1.5">ملاحظات</div>
                    <div>• {TAX_NOTE}</div>
                    {serviceType !== "finishing" && (
                      <div>• كمية الحفر تقديرية وتُراجع وفق الأبعاد والمناسيب الفعلية.</div>
                    )}
                    <div>
                      • السعر النهائي يعتمد على المخططات التنفيذية والمعاينة ونطاق
                      العمل.
                    </div>
                    {!isBuiltAreaMode && (
                      <div>• يفترض النموذج دورين متساويين وملحقًا بنسبة 70٪ من الأرضي، ونسبة بناء {formatNumber(buildRatio)}٪.</div>
                    )}
                    {hasBasement && <div>• البدروم {formatNumber(basementRatioNumber)}٪ من مساحة الأرضي.</div>}
                    {hasPool && <div>• المسبح التقديري بمقاس 2.5 × 4 م.</div>}
                    {hasRoofSeating && <div>• جلسات السطح محسوبة على المساحة المتبقية بعد الملحق.</div>}
                  </div>
                </div>
              </div>,
              document.body,
              )}
            </>
          )}

          <div className="rounded-2xl border border-gold/20 bg-gold/5 p-4 md:p-5 no-print">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="text-sm md:text-base font-bold text-gold">
                  هل ترغب في تسعير بنود محددة؟
                </div>
                <div className="mt-1 text-sm text-white/75 leading-7">
                  اختر الأعمال المطلوبة وكمياتها مثل الدهانات والبلاط لحساب تقدير منفصل لها.
                </div>
              </div>

              <Link
                to={detailedCalculatorLink}
                className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-extrabold text-black hover:opacity-90 transition"
              >
                فتح الحاسبة التفصيلية
              </Link>
            </div>
          </div>

          <section className="max-w-5xl mx-auto text-right no-print space-y-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gold">
                كم تكلفة بناء فيلا في الرياض؟
              </h2>

              <p className="mt-4 text-white/80 leading-8">
                تختلف تكلفة بناء الفيلا في الرياض حسب مساحة الأرض، وعدد الشوارع،
                وعرض الشارع الرئيسي، ونسبة البناء التقديرية، ونوع الخدمة المطلوبة،
                سواء كانت عظم أو تشطيب أو تسليم مفتاح. كما تؤثر عناصر إضافية مثل
                البدروم والمصعد والمسبح وجلسات السطح على إجمالي التكلفة النهائية.
                تساعدك هذه الحاسبة التفاعلية على تكوين تصور سريع وعملي عن تكلفة
                المشروع قبل طلب العرض النهائي أو بدء مراجعة المخططات.
              </p>

              <p className="mt-4 text-white/80 leading-8">
                في المشاريع السكنية الخاصة يتم عادة احتساب المسطحات بناءً على
                المساحة المتوقعة القابلة للبناء، ثم يتم احتساب تكلفة التنفيذ حسب
                نوع الخدمة والمستوى المختار. لذلك تعتبر هذه الصفحة أداة مفيدة لكل
                من يبحث عن حاسبة تكلفة بناء فيلا في الرياض أو يريد معرفة تكلفة
                العظم أو التشطيب أو تسليم المفتاح بشكل أولي وواضح.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <h3 className="text-xl font-bold text-gold mb-4">
                  توزيع تكلفة بناء الفيلا عادةً
                </h3>

                <table className="w-full text-sm">
                  <tbody>
                    <tr className="border-b border-white/10">
                      <td className="py-2 text-right text-white/70">
                        الهيكل الخرساني
                      </td>
                      <td className="py-2 text-left font-bold text-white">40%</td>
                    </tr>
                    <tr className="border-b border-white/10">
                      <td className="py-2 text-right text-white/70">
                        أعمال التشطيب
                      </td>
                      <td className="py-2 text-left font-bold text-white">40%</td>
                    </tr>
                    <tr className="border-b border-white/10">
                      <td className="py-2 text-right text-white/70">
                        كهرباء وميكانيك
                      </td>
                      <td className="py-2 text-left font-bold text-white">10%</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-right text-white/70">
                        أعمال خارجية وملاحق
                      </td>
                      <td className="py-2 text-left font-bold text-white">10%</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                <h3 className="text-xl font-bold text-gold mb-4">
                  ماذا يشمل السعر عادة؟
                </h3>

                <div className="space-y-2 text-white/80 leading-7 text-sm">
                  <div>✔️ أعمال الحفر والأساسات</div>
                  <div>✔️ الهيكل الخرساني والعظم</div>
                  <div>✔️ التمديدات الأساسية حسب نوع الخدمة</div>
                  <div>✔️ التشطيب حسب المستوى المختار</div>
                  <div>
                    ✔️ البنود الإضافية مثل البدروم والمصعد والمسبح وجلسات السطح عند
                    تفعيلها
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
              <h3 className="text-xl font-bold text-gold mb-4">
                البدروم والمسبح والمصعد وجلسات السطح في مشاريع الفلل
              </h3>

              <p className="text-white/80 leading-8">
                في كثير من مشاريع الفلل في السعودية يتم اعتماد البدروم بنسبة
                تقريبية تعادل 60% من مساحة الدور الأرضي، مع إمكانية تعديل هذه
                النسبة حسب تصميم المشروع. كما يتم احتساب البدروم بمعامل أعلى من
                المسطح العادي بسبب زيادة أعمال الحفر والعزل والخرسانة.
              </p>

              <p className="mt-4 text-white/80 leading-8">
                كذلك يمكن أن يؤثر وجود المصعد أو المسبح أو جلسات السطح بشكل واضح
                على إجمالي التكلفة، ولهذا تتيح لك الحاسبة اختيار هذه العناصر ضمن
                النتيجة النهائية. ويتم احتساب جلسات السطح على المساحة المتبقية من
                السطح بعد خصم مساحة الملحق العلوي، مع تسعير يختلف حسب المستوى
                التجاري أو القياسي أو الفاخر.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
              <h3 className="text-xl font-bold text-gold mb-4">
                جدول مراحل تنفيذ بناء فيلا
              </h3>

              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-white/10">
                    <td className="py-3 text-right text-white/70">
                      الحفر والأساسات
                    </td>
                    <td className="py-3 text-left font-bold text-white">
                      2 – 3 أسابيع
                    </td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-3 text-right text-white/70">
                      الهيكل الخرساني
                    </td>
                    <td className="py-3 text-left font-bold text-white">
                      2 – 3 أشهر
                    </td>
                  </tr>
                  <tr className="border-b border-white/10">
                    <td className="py-3 text-right text-white/70">
                      التمديدات الأساسية
                    </td>
                    <td className="py-3 text-left font-bold text-white">
                      1 – 2 شهر
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-right text-white/70">
                      التشطيبات والتسليم
                    </td>
                    <td className="py-3 text-left font-bold text-white">
                      3 – 5 أشهر
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="mt-4 text-white/80 text-sm leading-7">
                مدة التنفيذ الإجمالية التقريبية لفيلا سكنية غالبًا تتراوح بين 8
                إلى 12 شهرًا، حسب حجم المشروع ومستوى التشطيب ونطاق الأعمال
                الإضافية.
              </div>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-gold/5 p-6">
              <h3 className="text-xl font-bold text-gold mb-4">
                هل تريد معرفة أسعار البنود التفصيلية؟
              </h3>

              <p className="text-white/85 leading-8">
                إذا كنت تريد معرفة تكلفة البنود والكميات بشكل تفصيلي، يمكنك
                الانتقال إلى الحاسبة التفصيلية الخاصة بالتشطيب والبنود، والتي
                تساعدك على تسعير الأعمال التفصيلية بشكل أوضح.
              </p>

              <div className="mt-4">
                <Link
                  to="/villa-finishing-price-riyadh"
                  className="inline-flex items-center justify-center rounded-lg bg-gold px-5 py-3 text-sm font-extrabold text-black hover:opacity-90 transition"
                >
                  فتح الحاسبة التفصيلية
                </Link>
              </div>
            </div>

            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gold mb-6">
                أسئلة شائعة حول تكلفة بناء الفلل في الرياض
              </h2>

              <div className="space-y-6 text-white/80 leading-relaxed">
                <div>
                  <h3 className="font-bold text-white mb-2">
                    هل هذه الحاسبة تعطي سعرًا نهائيًا؟
                  </h3>
                  <p>
                    لا، الحاسبة تعطي تقديرًا أوليًا سريعًا بناءً على المدخلات التي
                    يحددها المستخدم، بينما السعر النهائي يعتمد على المخططات
                    والموقع والمعاينة.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-white mb-2">
                    هل تشمل الحاسبة البدروم والمصعد والمسبح؟
                  </h3>
                  <p>
                    نعم، يمكن احتساب البدروم والمصعد والمسبح ضمن النتيجة التقديرية
                    حسب الخيارات المختارة داخل الحاسبة.
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-white mb-2">
                    كيف تُحسب جلسات السطح؟
                  </h3>
                  <p>
                    يتم احتساب جلسات السطح على المساحة المتبقية من السطح بعد خصم
                    مساحة الملحق العلوي، وتختلف قيمة المتر حسب المستوى التجاري أو
                    القياسي أو الفاخر.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-6">
              <h3 className="text-xl font-bold text-gold mb-4">ملاحظات مهمة</h3>

              <ul className="space-y-2 text-white/80 leading-7 text-sm">
                <li>✔️ النتيجة التقديرية ليست عرض سعر نهائي.</li>
                <li>✔️ تعتمد الدقة النهائية على المخططات والموقع ونطاق العمل.</li>
                <li>
                  ✔️ تعتمد نسبة البناء المقترحة على عدد الشوارع وعرض الشارع بافتراض أن الأرض مربعة. راجع النسبة في رخصتك.
                </li>
                <li>✔️ يمكن تعديل نسبة البدروم حسب مشروعك.</li>
                <li>
                  ✔️ يُحتسب الحفر في العظم وتسليم المفتاح بمعامل تقريبي مرتبط بالمسطحات. الكمية الفعلية تتطلب مراجعة أبعاد الحفر ومنسوب التأسيس.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
