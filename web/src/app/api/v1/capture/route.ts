import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { stripAtmStamp } from "@/lib/tracking/atm-stamp";

export async function POST(request: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      try {
        const text = await request.text();
        body = JSON.parse(text);
      } catch {
        body = {};
      }
    }

    const {
      store_id,
      track_id,
      fbp,
      fbc,
      fbclid,
      landing_page,
      event_source_url,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      utm_term: rawUtmTerm,
      phone: rawPhone,
      email: rawEmail,
      firstName: rawFirstName,
      lastName: rawLastName,
      customer: rawCustomer,
      user_data: rawUserData,
    } = body;

    // "atm_<track_id>" é carimbo do pixel no utm_term, não é UTM de campanha
    const utm_term = typeof rawUtmTerm === "string" ? stripAtmStamp(rawUtmTerm) : rawUtmTerm;

    if (!track_id || !/^[A-Za-z0-9_-]{16,80}$/.test(track_id)) {
      return NextResponse.json({ ok: false, error: "track_id inválido" }, { status: 400 });
    }

    if (!store_id) {
      return NextResponse.json({ ok: false, error: "store_id obrigatório" }, { status: 400 });
    }

    // IP real e User Agent do cabeçalho do navegador (nunca do servidor)
    const forwarded = request.headers.get("x-forwarded-for");
    const client_ip = forwarded
      ? forwarded.split(",")[0].trim()
      : request.headers.get("x-real-ip") || "127.0.0.1";
    const client_user_agent = request.headers.get("user-agent") || "";

    const phone = rawPhone || rawCustomer?.phone || rawUserData?.phone || null;
    const email = rawEmail || rawCustomer?.email || rawUserData?.email || null;
    const firstName = rawFirstName || rawCustomer?.firstName || rawUserData?.firstName || null;
    const lastName = rawLastName || rawCustomer?.lastName || rawUserData?.lastName || null;

    // Se capturou telefone ou e-mail, atualiza o grafo de identidade e libera o buffer de eventos
    if (phone || email) {
      const { stitchVisitorIdentity, enrichAndFlushBufferedEvents, retroactivelyEnrichCompletedEvents } = await import("@/lib/tracking/identity-stitcher");
      const piiObj = {
        phone,
        email,
        firstName,
        lastName,
        client_ip,
        client_user_agent,
        fbp,
        fbc,
      };
      await stitchVisitorIdentity(store_id, track_id, fbp, piiObj);

      enrichAndFlushBufferedEvents(store_id, track_id, fbp, piiObj).catch(() => {});
      retroactivelyEnrichCompletedEvents(store_id, track_id, fbp, piiObj).catch(() => {});
    }

    const sessionData: Record<string, unknown> = {
      store_id,
      track_id,
      fbp: fbp || null,
      fbc: fbc || null,
      fbclid: fbclid || null,
      client_ip,
      client_user_agent,
      landing_page: landing_page || null,
      event_source_url: event_source_url || null,
      utm_source: utm_source || null,
      utm_medium: utm_medium || null,
      utm_campaign: utm_campaign || null,
      utm_content: utm_content || null,
      utm_term: utm_term || null,
      updated_at: new Date().toISOString(),
    };
    // Campos vazios não entram no upsert: o heartbeat de outra página não apaga UTMs, fbc e fbclid já gravados
    for (const key of Object.keys(sessionData)) {
      if (sessionData[key] === null || sessionData[key] === "") delete sessionData[key];
    }

    // Persistir/enriquecer a sessão no Supabase via Admin Client
    const supabase = createAdminClient();
    const { error: upsertError } = await supabase
      .from("sessions")
      .upsert(sessionData, {
        onConflict: "store_id,track_id",
        ignoreDuplicates: false,
      });

    // Histórico de toques (first/last click): só acrescenta quando a origem do clique muda.
    // O índice único (store_id, track_id, touch_key) evita duplicar o mesmo toque.
    const hasClickSignal = Boolean(utm_campaign || utm_source || utm_content || fbclid);
    if (hasClickSignal) {
      // utm_content ganha o sufixo "::fbclid::" nas páginas seguintes: fica de fora da chave para não duplicar o toque
      const contentForKey = String(utm_content || "").split("::")[0];
      const touchKey = [utm_source, utm_medium, utm_campaign, contentForKey, utm_term, fbclid]
        .map((v) => String(v || "").trim())
        .join("¦")
        .slice(0, 900);
      const { error: touchError } = await supabase.from("visitor_touches").upsert(
        {
          store_id,
          track_id,
          fbp: fbp || null,
          fbc: fbc || null,
          fbclid: fbclid || null,
          utm_source: utm_source || null,
          utm_medium: utm_medium || null,
          utm_campaign: utm_campaign || null,
          utm_content: utm_content || null,
          utm_term: utm_term || null,
          touch_key: touchKey,
          landing_page: landing_page || null,
          event_source_url: event_source_url || null,
        },
        { onConflict: "store_id,track_id,touch_key", ignoreDuplicates: true }
      );
      if (touchError) console.warn("[Capture API] Aviso ao gravar toque:", touchError.message);
    }

    if (upsertError) {
      // Logar o erro mas não bloquear a resposta — resiliência máxima
      console.error(`[Capture API] Erro ao persistir sessão (${track_id.slice(-8)}):`, upsertError.message);
    } else {
      console.log(
        `[Capture API] Sessão persistida: ${track_id.slice(-8)} | IP: ${client_ip} | fbp: ${fbp ? "✓" : "✗"} | fbc: ${fbc ? "✓" : "✗"} | PII: [${phone ? "PH" : ""}${email ? " EM" : ""}]`
      );
    }

    // CORS Headers
    const origin = request.headers.get("origin") || "*";
    const response = NextResponse.json({ ok: true, track_id });
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    response.headers.set("Access-Control-Allow-Headers", "Content-Type");
    response.headers.set("Access-Control-Allow-Credentials", "true");

    return response;
  } catch (error) {
    console.error("Erro no capture-tracking API:", error);
    return NextResponse.json({ ok: false, error: "Erro interno no servidor" }, { status: 500 });
  }
}

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin") || "*";
  const response = new NextResponse(null, { status: 204 });
  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}
