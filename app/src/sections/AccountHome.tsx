import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SeoHead from "@/components/SeoHead";
import { estimateLevelLabel } from "@/lib/signupInputs";
import { TAX_NOTE } from "@/lib/estimateRates";

type ActivatedUser = {
  phone: string;
  activatedAt: string;
  hasProject: boolean;
  clientId: string | null;
  expiresAt?: number;
};

type SavedItem = {
  title?: string;
  name?: string;
  label?: string;
  quantity?: number;
  qty?: number;
  unit?: string;
  total?: number;
  line_total?: number;
  amount?: number;
};

type CalculatorResult = {
  id: string;
  area?: number;
  finishing_level?: string;
  estimated_cost?: number;
  created_at?: string;
  work_type?: string;
  base_total?: number;
  extras_total?: number;
  grand_total?: number;
  items_json?: SavedItem[];
};

const STORAGE_KEY = "pybcco_activated_user";

function formatDate(value?: string) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "غير متاح";
  return d.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });
}

function escapePrintText(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function money(value: number) {
  const x = Number(value || 0);
  return new Intl.NumberFormat("ar-SA").format(x);
}

function normalizeSavedItems(items?: SavedItem[]): Array<{
  title: string;
  quantity: number;
  unit: string;
  total: number;
}> {
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      const title = String(item?.title || item?.name || item?.label || "").trim();
      const quantity = Number(item?.quantity ?? item?.qty ?? 0);
      const unit = String(item?.unit || "").trim();
      const total = Number(item?.total ?? item?.line_total ?? item?.amount ?? 0);

      return {
        title,
        quantity,
        unit,
        total,
      };
    })
    .filter((item) => item.title && Number.isFinite(item.total) && item.total > 0);
}

function workTypeLabel(value?: string) {
  if (!value) return "-";

  const v = String(value).toLowerCase();

  if (v === "finishing") return "تشطيب";
  if (v === "bone") return "عظم";
  if (v === "turnkey") return "تسليم مفتاح";
  if (v === "full") return "تشطيب كامل";
  if (v === "bone_to_finish") return "تشطيب عظم إلى تسليم";
  if (v === "renovation") return "ترميم / تجديد";
  if (v === "apartment") return "تشطيب شقة";

  return value;
}

export default function AccountHome() {
  const navigate = useNavigate();
  const [user, setUser] = useState<ActivatedUser | null>(null);
  const [checking, setChecking] = useState(true);

  const [latestResult, setLatestResult] = useState<CalculatorResult | null>(null);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [deletingEstimate, setDeletingEstimate] = useState(false);
  const [deletingItemIndex, setDeletingItemIndex] = useState<number | null>(null);
  const [hasProject, setHasProject] = useState(false);
const [projectsCount, setProjectsCount] = useState(0);
const [projectCheckLoading, setProjectCheckLoading] = useState(false);

const checkProjectStatus = useCallback(async (phone: string) => {
  setProjectCheckLoading(true);

  try {
    const res = await fetch(
      `/api/check-user-client?phone=${encodeURIComponent(phone)}`
    );

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setHasProject(false);
      setProjectsCount(0);
      return;
    }

    const found = !!data?.found;
    const count = Number(data?.projectsCount || 0);

    setHasProject(found && count > 0);
    setProjectsCount(count);
  } catch {
    setHasProject(false);
    setProjectsCount(0);
  } finally {
    setProjectCheckLoading(false);
  }
}, []);
  

  const loadLatestResult = useCallback(async (phone: string) => {
    setResultsLoading(true);

    try {
      const res = await fetch("/api/get-user-calculator-results", {
        method: "GET",
        headers: {
          "x-user-phone": phone,
        },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setLatestResult(null);
        return;
      }

      const results = Array.isArray(data?.results) ? data.results : [];
      setLatestResult(results.length > 0 ? results[0] : null);
    } catch {
      setLatestResult(null);
    } finally {
      setResultsLoading(false);
    }
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      navigate("/portal", { replace: true });
      return;
    }

    try {
      const parsed = JSON.parse(raw) as ActivatedUser;

      if (!parsed?.phone) {
  localStorage.removeItem(STORAGE_KEY);
  navigate("/portal", { replace: true });
  return;
}

if (
  parsed?.expiresAt &&
  Number(parsed.expiresAt) > 0 &&
  Number(parsed.expiresAt) < Date.now()
) {
  localStorage.removeItem(STORAGE_KEY);
  navigate("/portal", { replace: true });
  return;
}

      setUser(parsed);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      navigate("/portal", { replace: true });
    } finally {
      setChecking(false);
    }
  }, [navigate]);

  useEffect(() => {
  if (!user?.phone) return;
  loadLatestResult(user.phone);
  checkProjectStatus(user.phone);
}, [user?.phone, loadLatestResult, checkProjectStatus]);

  const accountStatus = useMemo(() => {
  if (!user) return "غير معروف";
  if (projectCheckLoading) return "جاري التحقق من المشروع...";
  return hasProject ? "يوجد مشروع مرتبط" : "الحساب مفعل بدون مشروع";
}, [user, hasProject, projectCheckLoading]);

  const savedItems = useMemo(() => {
    return normalizeSavedItems(latestResult?.items_json);
  }, [latestResult?.items_json]);

  const baseTotal = Number(latestResult?.base_total || 0);
  const extrasTotal = Number(latestResult?.extras_total || 0);
  const itemTotal = savedItems.reduce((sum, item) => sum + item.total, 0);
  const grandTotal = [
    Number(latestResult?.grand_total),
    Number(latestResult?.estimated_cost),
    baseTotal + extrasTotal,
    itemTotal,
  ].find((amount) => Number.isFinite(amount) && amount > 0) ?? 0;
  const area = Number(latestResult?.area);
  const workType = latestResult?.work_type;
  const structural = workType === "bone" || latestResult?.finishing_level === "bone";
  const byItem = latestResult?.finishing_level === "boq" ||
    (savedItems.length > 0 && workType === "finishing" && !(area > 0) && baseTotal === 0);
  const levelLabel = estimateLevelLabel(byItem ? "boq" : latestResult?.finishing_level || "");
  const quoteDate = formatDate(latestResult?.created_at);

  // The account view and the printable copy use the same available fields.
  const metadata = [
    { label: "نوع العمل", value: workTypeLabel(structural ? "bone" : workType) },
    ...(!structural && levelLabel
      ? [{ label: byItem ? "طريقة التقدير" : "مستوى التشطيب", value: levelLabel }]
      : []),
    ...(Number.isFinite(area) && area > 0
      ? [{ label: "المساحة", value: `${money(area)} م²` }]
      : []),
    { label: "تاريخ الحفظ", value: quoteDate },
  ];
  const totals = [
    ...(baseTotal > 0 && (extrasTotal > 0 || baseTotal !== grandTotal)
      ? [{ label: "التكلفة الأساسية", value: baseTotal }]
      : []),
    ...(extrasTotal > 0 && (baseTotal > 0 || extrasTotal !== grandTotal)
      ? [{ label: "إجمالي البنود الإضافية", value: extrasTotal }]
      : []),
    { label: "الإجمالي التقديري", value: grandTotal },
  ];
  const summaryNote = "هذا ملخص للتكلفة التقديرية. لم تُحفظ معه كميات أو بنود تفصيلية.";

  const handleLogout = async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("pybcco_client_token");

    await fetch("/api/client-logout", {
      method: "POST",
      credentials: "include",
    }).catch(() => {});

    navigate("/portal", { replace: true });
  };

  const handleDeleteEstimate = async () => {
    if (!latestResult || !user?.phone || deletingEstimate) return;

    const confirmed = window.confirm("هل تريد حذف هذا التقدير بالكامل؟");
    if (!confirmed) return;

    try {
      setDeletingEstimate(true);

      const res = await fetch("/api/delete-calculator-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          result_id: latestResult.id,
          phone: user.phone,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        alert(data?.error || "تعذر حذف التقدير.");
        return;
      }

      setLatestResult(null);
    } catch {
      alert("حدث خطأ أثناء حذف التقدير.");
    } finally {
      setDeletingEstimate(false);
    }
  };

  const handleDeleteItem = async (itemIndex: number) => {
    if (!latestResult || !user?.phone) return;

    const confirmed = window.confirm("هل تريد حذف هذا البند من التقدير؟");
    if (!confirmed) return;

    try {
      setDeletingItemIndex(itemIndex);

      const res = await fetch("/api/update-calculator-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          result_id: latestResult.id,
          phone: user.phone,
          item_index: itemIndex,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        alert(data?.error || "تعذر حذف البند.");
        return;
      }

      const updated = data?.result || null;

      if (updated) {
        setLatestResult(updated);
      } else {
        await loadLatestResult(user.phone);
      }
    } catch {
      alert("حدث خطأ أثناء حذف البند.");
    } finally {
      setDeletingItemIndex(null);
    }
  };

  const handleDownloadPdf = () => {
    if (!latestResult || !user) return;

    const itemsRows = savedItems.map((item, index) => `
      <tr>
        <td>${index + 1}</td>
        <td style="text-align:right">${escapePrintText(item.title)}</td>
        <td>${escapePrintText(item.quantity)}</td>
        <td>${escapePrintText(item.unit || "-")}</td>
        <td>${escapePrintText(money(item.total))} ريال</td>
      </tr>
    `).join("");

    const html = `
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8" />
          <title>عرض سعر تقديري - بنيان الهرم للمقاولات</title>
          <style>
            body{
              font-family: Arial, sans-serif;
              margin:0;
              padding:32px;
              color:#111827;
              background:#ffffff;
            }
            .sheet{
              max-width:1100px;
              margin:0 auto;
            }
            .header{
              display:flex;
              justify-content:space-between;
              align-items:flex-start;
              gap:20px;
              border-bottom:2px solid #d4af37;
              padding-bottom:18px;
              margin-bottom:24px;
            }
            .brand-title{
              font-size:28px;
              font-weight:700;
              margin:0 0 6px 0;
              color:#111827;
            }
            .brand-sub{
              font-size:14px;
              color:#4b5563;
              line-height:1.9;
            }
            .quote-box{
              text-align:left;
              min-width:260px;
            }
            .quote-title{
              font-size:24px;
              font-weight:700;
              color:#111827;
              margin-bottom:10px;
            }
            .meta{
              margin:18px 0 24px 0;
              display:grid;
              grid-template-columns:repeat(2, minmax(0, 1fr));
              gap:12px;
            }
            .meta-card{
              border:1px solid #e5e7eb;
              border-radius:10px;
              padding:12px 14px;
              background:#fafafa;
            }
            .meta-label{
              font-size:12px;
              color:#6b7280;
              margin-bottom:6px;
            }
            .meta-value{
              font-size:16px;
              font-weight:700;
              color:#111827;
            }
            table{
              width:100%;
              border-collapse:collapse;
              margin-top:18px;
              font-size:14px;
            }
            tr, .totals, .note { break-inside: avoid; }
            td { padding:10px; border:1px solid #d4d4d4; text-align:center; overflow-wrap:anywhere; }
            thead th{
              background:#111827;
              color:#ffffff;
              padding:12px 10px;
              border:1px solid #111827;
            }
            .totals{
              margin-top:24px;
              width:360px;
              margin-right:auto;
              border:1px solid #e5e7eb;
              border-radius:12px;
              overflow:hidden;
            }
            .total-row{
              display:flex;
              justify-content:space-between;
              padding:12px 14px;
              border-bottom:1px solid #e5e7eb;
              background:#fff;
            }
            .total-row:last-child{
              border-bottom:none;
            }
            .grand{
              background:#fff8db;
              font-weight:700;
              font-size:16px;
            }
            .note{
              margin-top:26px;
              padding:14px 16px;
              background:#fffbeb;
              border:1px solid #fde68a;
              border-radius:10px;
              line-height:1.9;
              font-size:13px;
              color:#374151;
            }
            .footer{
              margin-top:28px;
              border-top:1px solid #e5e7eb;
              padding-top:14px;
              font-size:13px;
              color:#4b5563;
              line-height:1.9;
            }
            @media print {
              body{
                padding:14px;
              }
              .sheet{
                max-width:none;
              }
            }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="header">
              <div>
                <h1 class="brand-title">بنيان الهرم للمقاولات</h1>
                <div class="brand-sub">
                  عرض سعر تقديري مبدئي لأعمال التشطيب والبناء<br />
                  الرياض - المملكة العربية السعودية<br />
                  الجوال: 0550604837<br />
                  البريد: info@pybcco.com
                </div>
              </div>

              <div class="quote-box">
                <div class="quote-title">عرض سعر تقديري</div>
                <div class="brand-sub">
                  التاريخ: ${escapePrintText(quoteDate)}<br />
                  رقم الجوال: ${escapePrintText(user.phone)}<br />
                  الموقع: pybcco.com
                </div>
              </div>
            </div>

            <div class="meta">
              ${metadata.map(({ label, value }) => `
                <div class="meta-card">
                  <div class="meta-label">${escapePrintText(label)}</div>
                  <div class="meta-value">${escapePrintText(value)}</div>
                </div>
              `).join("")}
            </div>

            ${savedItems.length ? `
            <table>
              <thead>
                <tr>
                  <th style="width:5%;">#</th>
                  <th>البند</th>
                  <th style="width:12%;">الكمية</th>
                  <th style="width:12%;">الوحدة</th>
                  <th style="width:20%;">الإجمالي</th>
                </tr>
              </thead>
              <tbody>${itemsRows}</tbody>
            </table>
            ` : `<p>${escapePrintText(summaryNote)}</p>`}

            <div class="totals">
              ${totals.map(({ label, value }, index) => `
                <div class="total-row${index === totals.length - 1 ? " grand" : ""}">
                  <span>${escapePrintText(label)}</span>
                  <strong>${escapePrintText(money(value))} ريال</strong>
                </div>
              `).join("")}
            </div>

            <div class="note">
              هذا عرض سعر تقديري أولي مبني على البيانات المُدخلة في الحاسبة، والغرض منه إعطاء تصور مبدئي عن تكلفة المشروع.
              يتحدد السعر النهائي حسب المخططات والمعاينة والمواصفات وكميات التنفيذ الفعلية.
              ${escapePrintText(TAX_NOTE)}
            </div>

            <div class="footer">
              بنيان الهرم للمقاولات — pybcco.com<br />
              لأعمال التشطيب، البناء، الترميم، ومتابعة المشاريع.
            </div>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=1200,height=900");

    if (!printWindow) {
      alert("تعذر فتح نافذة تحميل عرض السعر. يرجى السماح بالنوافذ المنبثقة.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  if (checking) {
  return (
    <>
      <SeoHead
        title="حسابي | بنيان الهرم للمقاولات"
        description="صفحة حساب العميل."
        canonical="https://pybcco.com/account"
        robots="noindex,follow"
      />
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        جاري التحقق من الحساب...
      </div>
    </>
  );
}
  if (!user) return null;

  return (
  <>
    <SeoHead
      title="حسابي | بنيان الهرم للمقاولات"
      description="صفحة حساب العميل."
      canonical="https://pybcco.com/account"
      robots="noindex,follow"
    />

    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-2xl border bg-white p-6 shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-black">حسابي</h1>
              <p className="mt-2 leading-8 text-gray-600">
                تم تسجيل دخولك تلقائيًا لأن حسابك مفعل على هذا الجهاز.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-black px-4 py-2 text-sm font-bold text-black transition hover:bg-black hover:text-white"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-2 text-sm text-gray-500">رقم الجوال</div>
            <div className="font-semibold text-black">{user.phone}</div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-2 text-sm text-gray-500">حالة الحساب</div>
            <div className="font-semibold text-black">{accountStatus}</div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-2 text-sm text-gray-500">تاريخ التفعيل</div>
            <div className="font-semibold text-black">
              {formatDate(user.activatedAt)}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-black">آخر تقدير محفوظ</h2>
              <p className="mt-1 text-sm text-gray-500">
                نسخة محفوظة من آخر عرض سعر تقديري داخل حسابك.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/villa-finishing-price-riyadh"
                className="rounded-xl border border-black px-4 py-2 text-sm font-bold text-black transition hover:bg-black hover:text-white"
              >
                فتح الحاسبة
              </Link>

              {latestResult && (
                <>
                  <button
                    onClick={handleDownloadPdf}
                    className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-yellow-300"
                  >
                    تحميل عرض السعر PDF
                  </button>

                  <button
                    onClick={() =>
                      navigate("/request-project", {
                        state: {
                          calculator_result_id: latestResult.id,
                          work_type: latestResult.work_type,
                          finishing_level: byItem ? "boq" : latestResult.finishing_level,
                          area: latestResult.area,
                          items_json: latestResult.items_json || [],
                          grand_total: grandTotal,
                        },
                      })
                    }
                    className="rounded-xl bg-black px-4 py-2 text-sm font-bold text-white transition hover:opacity-90"
                  >
                    طلب تنفيذ هذا المشروع
                  </button>

                  <button
                    onClick={handleDeleteEstimate}
                    disabled={deletingEstimate}
                    className="rounded-xl border border-red-500 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    {deletingEstimate ? "جاري الحذف..." : "حذف التقدير بالكامل"}
                  </button>
                </>
              )}
            </div>
          </div>

          {resultsLoading ? (
            <p className="text-sm text-gray-500">جاري تحميل آخر التقديرات...</p>
          ) : latestResult ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
                {metadata.map(({ label, value }) => (
                  <div key={label} className="rounded-xl bg-gray-50 p-4">
                    <div className="mb-2 text-sm text-gray-500">{label}</div>
                    <div className="font-semibold text-black">{value}</div>
                  </div>
                ))}
              </div>

              {savedItems.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="min-w-full text-right">
                    <thead className="bg-black text-white">
                      <tr>
                        <th className="px-4 py-3 text-sm font-bold">البند</th>
                        <th className="px-4 py-3 text-sm font-bold">الكمية</th>
                        <th className="px-4 py-3 text-sm font-bold">الوحدة</th>
                        <th className="px-4 py-3 text-sm font-bold">الإجمالي</th>
                        <th className="px-4 py-3 text-sm font-bold">إجراء</th>
                      </tr>
                    </thead>

                    <tbody>
                      {savedItems.map((item, index) => (
                          <tr
                            key={`${item.title}-${index}`}
                            className="border-t bg-white"
                          >
                            <td className="px-4 py-3 text-sm text-gray-800">
                              {item.title}
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-black">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700">
                              {item.unit || "-"}
                            </td>
                            <td className="px-4 py-3 text-sm font-bold text-black">
                              {money(item.total)} ريال
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleDeleteItem(index)}
                                disabled={deletingItemIndex === index}
                                className="text-sm font-bold text-red-600 transition hover:underline disabled:opacity-60"
                              >
                                {deletingItemIndex === index ? "جاري الحذف..." : "حذف"}
                              </button>
                            </td>
                          </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm leading-7 text-gray-600">{summaryNote}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]">
                {totals.map(({ label, value }, index) => (
                  <div key={label} className={index === totals.length - 1
                    ? "rounded-xl border border-yellow-300 bg-yellow-50 p-4"
                    : "rounded-xl bg-gray-50 p-4"}>
                    <div className="mb-2 text-sm text-gray-600">{label}</div>
                    <div className="text-lg font-extrabold text-black">{money(value)} ريال</div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                <p className="text-sm leading-8 text-gray-700">
                  هذا التقدير محفوظ داخل حسابك كمرجع مبدئي. {TAX_NOTE}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm leading-7 text-gray-600">
              لا يوجد تقدير محفوظ حتى الآن. يمكنك استخدام الحاسبة لحفظ أول تقدير
              داخل حسابك.
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {hasProject ? (
            <button
              onClick={() => navigate("/portal")}
              className="rounded-2xl border bg-white p-5 text-right shadow-sm transition hover:border-yellow-400 hover:shadow-md"
            >
              <div className="mb-2 text-lg font-bold text-black">
                عرض مشاريعي
              </div>
              <p className="text-sm leading-7 text-gray-600">
  تابع المشاريع، الدفعات، المستندات، التحديثات، والصور من مكان واحد.
  {projectsCount > 0 ? ` لديك ${projectsCount} مشروع/مشاريع مرتبطة.` : ""}
</p>
            </button>
          ) : (
            <Link
              to="/#contact"
              className="rounded-2xl border bg-white p-5 text-right shadow-sm transition hover:border-yellow-400 hover:shadow-md"
            >
              <div className="mb-2 text-lg font-bold text-black">
                طلب مشروع جديد
              </div>
              <p className="text-sm leading-7 text-gray-600">
                لا يوجد مشروع مرتبط بحسابك حاليًا. ابدأ من هنا بإرسال طلبك.
              </p>
            </Link>
          )}

          <Link
            to="/villa-finishing-price-riyadh"
            className="rounded-2xl border bg-white p-5 text-right shadow-sm transition hover:border-yellow-400 hover:shadow-md"
          >
            <div className="mb-2 text-lg font-bold text-black">
              الحاسبة / التسعير
            </div>
            <p className="text-sm leading-7 text-gray-600">
              احسب تكلفة مشروعك التقريبية أو ارجع إلى التسعير في أي وقت.
            </p>
          </Link>

          <a
            href="https://wa.me/966550604837"
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border bg-white p-5 text-right shadow-sm transition hover:border-yellow-400 hover:shadow-md"
          >
            <div className="mb-2 text-lg font-bold text-black">
              التواصل عبر واتساب
            </div>
            <p className="text-sm leading-7 text-gray-600">
              للاستفسارات السريعة أو المتابعة المباشرة مع فريقنا.
            </p>
          </a>

          <Link
            to="/decor"
            className="rounded-2xl border bg-white p-5 text-right shadow-sm transition hover:border-yellow-400 hover:shadow-md"
          >
            <div className="mb-2 text-lg font-bold text-black">
              زيارة المتجر
            </div>
            <p className="text-sm leading-7 text-gray-600">
              تصفح منتجات الديكور وابدأ طلب الشراء مباشرة من المنصة.
            </p>
          </Link>
        </div>

        {!hasProject && !projectCheckLoading && (
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">
            <p className="text-sm leading-8 text-gray-700">
              حسابك مفعل بنجاح، لكن لا يوجد مشروع مرتبط به حاليًا. يمكنك البدء
              بطلب مشروع جديد أو استخدام الحاسبة أو التواصل معنا مباشرة.
            </p>
          </div>
        )}
      </div>
        </div>
  </>
);
}