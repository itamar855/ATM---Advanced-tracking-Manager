import { createAdminClient } from "../supabase/server";
import { sanitizeCustomData } from "./event-builder";

/**
 * Página de origem do evento (event_source_url), obrigatória para eventos de site na Meta.
 * Ordem: a que o evento já guardou → a última página da sessão → o domínio da loja.
 * Nunca devolve um endereço inventado.
 */
export async function resolveEventSourceUrl(storeId: string, metaResp: Record<string, any> = {}): Promise<string> {
  const direct =
    metaResp.event_source_url ||
    metaResp.custom_data?.event_source_url ||
    metaResp.order_details?.event_source_url;
  if (typeof direct === "string" && /^https?:\/\//.test(direct)) return direct;

  try {
    const supabase = createAdminClient();
    if (metaResp.track_id) {
      const { data: session } = await supabase
        .from("sessions")
        .select("event_source_url")
        .eq("store_id", storeId)
        .eq("track_id", metaResp.track_id)
        .maybeSingle();
      if (session?.event_source_url && /^https?:\/\//.test(session.event_source_url)) return session.event_source_url;
    }
    const { data: store } = await supabase
      .from("stores")
      .select("custom_domains, checkout_domain, shop_domain")
      .eq("id", storeId)
      .maybeSingle();
    const domain = store?.custom_domains?.[0] || store?.checkout_domain || store?.shop_domain;
    if (domain) return `https://${String(domain).replace(/^https?:\/\//, "").replace(/\/+$/, "")}/`;
  } catch {
    // sem rede de segurança além da própria loja
  }
  return "";
}

/**
 * custom_data do evento reenviado pela fila ou liberado do buffer:
 * sem dado pessoal, sem value zerado (PageView não tem valor) e com moeda só quando há valor.
 */
export function buildQueueCustomData(
  customData: Record<string, any> = {},
  orderDetails: Record<string, any> = {}
): Record<string, any> {
  const cd = sanitizeCustomData(customData);
  const value = Number(cd.value ?? orderDetails.value ?? 0);
  if (value > 0) {
    cd.value = value;
    cd.currency = cd.currency || orderDetails.currency || "BRL";
  } else {
    delete cd.value;
    delete cd.currency;
  }
  if (!cd.content_type) cd.content_type = "product";
  return cd;
}
