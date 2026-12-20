import { createClient } from "@supabase/supabase-js";

export async function onRequestGet(context: { request: Request; env: { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string } }) {
  try {
    const supabaseUrl = context.env?.SUPABASE_URL;
    const supabaseServiceRoleKey = context.env?.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return new Response(
        JSON.stringify({ error: "Missing Supabase environment variables." }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const url = new URL(context.request.url);
    const token = String(url.searchParams.get("token") || "").trim();

    if (!token) {
      return new Response(JSON.stringify({ error: "Missing token." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { data: lead, error: leadError } = await supabase
      .from("signup_leads")
      .select("*")
      .eq("activation_token", token)
      .eq("activated", false)
      .maybeSingle();

    if (leadError) {
      return new Response(JSON.stringify({ error: leadError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!lead) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const phone = String(lead.phone || "").trim();
    const email = String(lead.email || "").trim().toLowerCase();
    const name = String(lead.name || "").trim();
    const source = lead.source ?? null;

    if (!phone || !email || !name) {
      return new Response(
        JSON.stringify({ error: "Lead data is incomplete." }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    let finalUser: { id: string; name: string; phone: string; email: string };

    const { data: existingUser, error: existingUserError } = await supabase
      .from("users")
      .select("*")
      .eq("phone", phone)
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

    if (existingUser) {
      if (String(existingUser.email || "").trim().toLowerCase() !== email) {
        return Response.json({ error: "رابط التفعيل غير صالح لهذا الحساب." }, { status: 400 });
      }
      finalUser = existingUser;
    } else {
      const userId = crypto.randomUUID();

      const { data: createdUser, error: insertUserError } = await supabase
        .from("users")
        .insert({
          id: userId,
          name,
          email,
          phone,
          source,
        })
        .select("*")
        .single();

      if (insertUserError) {
        return new Response(
          JSON.stringify({ error: insertUserError.message }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      finalUser = createdUser;
    }

    // Signup carries an estimate summary only. Detailed line items remain in the
    // calculator tab, where a signed-in user can save the full result.
    let estimateSaved: boolean | null = null;
    const total = Number(lead.estimated_cost);
    if (Number.isFinite(total) && total > 0) {
      const area = Number(lead.area) > 0 ? Number(lead.area) : 0;
      const level = lead.finishing_level || (area ? "standard" : "boq");
      const workType = source === "construction_bone" || level === "bone" ? "bone"
        : source === "construction" ? "turnkey" : "finishing";
      const { data: existingEstimate, error: lookupError } = await supabase
        .from("calculator_results")
        .select("id")
        .eq("user_id", finalUser.id)
        .eq("estimated_cost", total)
        .eq("area", area)
        .eq("finishing_level", level)
        .eq("work_type", workType)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      estimateSaved = !lookupError && !!existingEstimate;
      if (!lookupError && !existingEstimate) {
        const { error: saveError } = await supabase.from("calculator_results").insert({
          id: crypto.randomUUID(),
          user_id: finalUser.id,
          area,
          finishing_level: level,
          work_type: workType,
          estimated_cost: total,
          base_total: 0,
          extras_total: 0,
          grand_total: total,
          items_json: [],
          created_at: new Date().toISOString(),
        });
        estimateSaved = !saveError;
      }
    }

    const { error: updateLeadError } = await supabase
      .from("signup_leads")
      .update({
        activated: true,
        consumed: true,
      })
      .eq("id", lead.id);

    if (updateLeadError) {
      return new Response(
        JSON.stringify({ error: updateLeadError.message }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    await supabase
      .from("signup_leads")
      .update({
        activated: true,
        consumed: true,
      })
      .eq("phone", phone)
      .eq("activated", false);

    const { data: linkedClient, error: linkedClientError } = await supabase
      .from("clients")
      .select("id, access_token")
      .eq("phone", phone)
      .maybeSingle();

    if (linkedClientError) {
      return new Response(
        JSON.stringify({ error: linkedClientError.message }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const responseHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    };

    const clientAccessToken = String(linkedClient?.access_token || "").trim();

    if (clientAccessToken) {
      responseHeaders["Set-Cookie"] = [
        `pybcco_client=${encodeURIComponent(clientAccessToken)}`,
        "HttpOnly",
        "Secure",
        "Path=/",
        "SameSite=Lax",
        `Max-Age=${60 * 60 * 24 * 365}`,
      ].join("; ");
    }

    return new Response(
      JSON.stringify({
        success: true,
        estimateSaved,
        message: "تم تفعيل الحساب بنجاح.",
        user: {
          id: finalUser.id,
          name: finalUser.name,
          email: finalUser.email,
          phone: finalUser.phone,
          activatedAt: new Date().toISOString(),
        },
        client: linkedClient
          ? { id: linkedClient.id, hasPortalSession: !!clientAccessToken }
          : null,
      }),
      {
        status: 200,
        headers: responseHeaders,
      }
    );
  } catch {
    return Response.json({ error: "تعذّر إكمال التفعيل." }, { status: 500 });
  }
}
