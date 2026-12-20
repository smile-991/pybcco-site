import { campaignLabel, campaignTerms, isCampaignActive, standardBenefit } from "../../src/lib/campaign";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

import { normalizeSaudiPhone, estimateLevelLabel } from "../../src/lib/signupInputs";
import { TAX_NOTE } from "../../src/lib/estimateRates";

type SignupContext = {
  request: Request;
  env: { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string; FROM_EMAIL: string; RESEND_API_KEY: string };
};

function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function positiveNumber(value: unknown) {
  return typeof value === "number" && value > 0 && Number.isSafeInteger(Math.round(value)) ? value : null;
}

export async function onRequestPost(context: SignupContext) {
  try {
    const supabaseUrl = context.env?.SUPABASE_URL;
    const supabaseServiceRoleKey = context.env?.SUPABASE_SERVICE_ROLE_KEY;
    const resendApiKey = context.env?.RESEND_API_KEY;
    const fromEmail = context.env?.FROM_EMAIL;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return new Response(
        JSON.stringify({ error: "Missing Supabase environment variables." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    if (!resendApiKey || !fromEmail) {
      return new Response(
        JSON.stringify({ error: "Missing email environment variables." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);
    const resend = new Resend(resendApiKey);

    const body = await context.request.json().catch(() => null);
    const normalizedPhone = normalizeSaudiPhone(body?.phone);
    const normalizedEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const normalizedName = typeof body?.name === "string" ? body.name.trim() : "";
    if (!normalizedPhone || !normalizedName || normalizedName.length > 100 ||
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
      return Response.json({ error: "تحقق من الاسم والجوال والبريد الإلكتروني." }, { status: 400 });
    }

    const source = ["construction", "construction_bone", "construction_finishing", "finishing", "offers-3-discount"]
      .includes(body.source) ? body.source : "calculator";
    const estimated_cost = positiveNumber(body.estimated_cost);
    const area = estimated_cost && source !== "finishing" ? positiveNumber(body.area) : null;
    const finishing_level = estimated_cost && estimateLevelLabel(body.finishing_level) ? body.finishing_level : null;

    const buildAndSendActivationEmail = async ({
      toEmail,
      toName,
      token,
      areaValue,
      finishingLevelValue,
      estimatedCostValue,
    }: {
      toEmail: string;
      toName: string;
      token: string;
      areaValue?: number | null;
      finishingLevelValue?: string | null;
      estimatedCostValue?: number | null;
    }) => {
      const activateUrl = `https://pybcco.com/activate-account/?token=${encodeURIComponent(
        token
      )}`;

      const areaText =
        areaValue !== null && areaValue !== undefined
          ? `<p><strong>المساحة:</strong> ${areaValue} م²</p>`
          : "";

      const label = estimateLevelLabel(finishingLevelValue || "");
      const levelText = label ? `<p><strong>فئة التقدير:</strong> ${label}</p>` : "";

      const estimateText =
        estimatedCostValue !== null && estimatedCostValue !== undefined
          ? `<p><strong>التقدير التقريبي:</strong> ${Number(
              estimatedCostValue
            ).toLocaleString("en-US")} ريال</p>`
          : "";

      const { error: emailError } = await resend.emails.send({
        from: fromEmail,
        to: toEmail,
        subject: "فعّل حسابك الآن - PYBCCO",
        html: `
          <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#111">
            <h2>مرحبًا ${escapeText(toName)}</h2>
            <p>تم استلام طلب إنشاء الحساب بنجاح.</p>
            <p>اضغط الزر التالي لتفعيل حسابك:</p>

            <p style="margin:24px 0;">
              <a
                href="${activateUrl}"
                style="background:#eab308;color:#111;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;"
              >
                تفعيل الحساب
              </a>
            </p>

            ${areaText}
            ${levelText}
            ${estimateText}
            ${estimateText ? `<p>${TAX_NOTE}</p>` : ""}

            <hr style="margin:24px 0;border:none;border-top:1px solid #ddd" />

            <p><strong>مزايا الحساب:</strong></p>
            <ul>
              <li>${isCampaignActive() ? `${campaignLabel}. ${campaignTerms}` : standardBenefit}</li>
              <li>ضمان إضافي 6 أشهر</li>
              <li>حفظ تقدير المشروع</li>
              <li>متابعة المشروع عبر بوابة العملاء</li>
            </ul>

            <p>بنيان الهرم للمقاولات - PYBCCO</p>
          </div>
        `,
      });
      if (emailError) throw new Error("Activation email could not be delivered.");
    };

    const { data: existingUser, error: existingUserError } = await supabase
      .from("users")
      .select("id, email, name, phone")
      .eq("phone", normalizedPhone)
      .maybeSingle();

    if (existingUserError) {
      return new Response(
        JSON.stringify({ error: existingUserError.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Never send a returning customer's activation link to a different address.
    if (existingUser && String(existingUser.email || "").trim().toLowerCase() !== normalizedEmail) {
      return Response.json({ error: "راجع البريد المرتبط بالحساب." }, { status: 409 });
    }

    const { data: existingLead, error: existingLeadError } = await supabase
      .from("signup_leads")
      .select(
        "id, email, name, phone, source, area, finishing_level, estimated_cost, activated, consumed"
      )
      .eq("phone", normalizedPhone)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingLeadError) {
      return new Response(
        JSON.stringify({ error: existingLeadError.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    if (existingUser || existingLead) {
      const activationToken = crypto.randomUUID();

      // نحدّث فقط إذا كان الـ lead الأخير غير مفعّل
      if (existingLead && existingLead.activated === false) {
        const { error: updateLeadError } = await supabase
          .from("signup_leads")
          .update({
            activation_token: activationToken,
            email: normalizedEmail,
            name: normalizedName,
            source,
            area,
            finishing_level,
            estimated_cost,
            consumed: false,
            activated: false,
          })
          .eq("id", existingLead.id);

        if (updateLeadError) {
          return new Response(
            JSON.stringify({ error: updateLeadError.message }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          );
        }
      } else {
        // إذا لا يوجد lead، أو الموجود مفعّل سابقًا → ننشئ lead جديد
        const { error: insertLeadError } = await supabase
          .from("signup_leads")
          .insert({
            email: normalizedEmail,
            name: normalizedName,
            phone: normalizedPhone,
            source,
            area,
            finishing_level,
            estimated_cost,
            consumed: false,
            activated: false,
            activation_token: activationToken,
          });

        if (insertLeadError) {
          return new Response(
            JSON.stringify({ error: insertLeadError.message }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            }
          );
        }
      }

      await buildAndSendActivationEmail({
        toEmail: normalizedEmail,
        toName: normalizedName,
        token: activationToken,
        areaValue: area,
        finishingLevelValue: finishing_level,
        estimatedCostValue: estimated_cost,
      });

      return new Response(
        JSON.stringify({
          success: false,
          alreadyRegistered: true,
          resendActivation: true,
          message:
            `رقم الجوال ${normalizedPhone} لديه حساب مسجل بالفعل. ` +
            `تم إرسال رابط تفعيل جديد إلى بريدك الإلكتروني.`,
        }),
        {
          status: 409,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const activationToken = crypto.randomUUID();

    const { error: insertError } = await supabase.from("signup_leads").insert({
      email: normalizedEmail,
      name: normalizedName,
      phone: normalizedPhone,
      source,
      area,
      finishing_level,
      estimated_cost,
      consumed: false,
      activated: false,
      activation_token: activationToken,
    });

    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    await buildAndSendActivationEmail({
      toEmail: normalizedEmail,
      toName: normalizedName,
      token: activationToken,
      areaValue: area,
      finishingLevelValue: finishing_level,
      estimatedCostValue: estimated_cost,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return Response.json({ error: "تعذّر إتمام التسجيل، حاول مجددًا بعد قليل." }, { status: 500 });
  }
}
