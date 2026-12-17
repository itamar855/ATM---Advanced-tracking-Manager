import { sha256Hash, hashEmail, hashPhone, hashState } from "../encryption";
import { NormalizedOrder } from "../types";
import { MetaEvent } from "../meta/capi";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers de Normalização e Hash (regras Meta CAPI)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normaliza e hasheia um nome (primeiro ou último) conforme exige a Meta.
 * Remove acentos, converte para lowercase e aplica SHA-256.
 */
function hashName(value: string): string {
  return sha256Hash(
    value
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove acentos
  );
}

/**
 * Normaliza e hasheia cidade.
 * Meta exige: lowercase, sem espaços extras, sem acentos, sem pontuação.
 */
function hashCity(value: string): string {
  return sha256Hash(
    value
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
  );
}

// hashState é importado de encryption.ts (fonte única da verdade para estados brasileiros)

/**
 * Normaliza e hasheia CEP/ZIP.
 * Remove qualquer caractere não-numérico antes de hashear.
 */
function hashZip(value: string): string {
  return sha256Hash(value.trim().replace(/\D/g, ""));
}

/**
 * Normaliza e hasheia país.
 * Meta exige código ISO 2 letras em lowercase (ex: "br", "us").
 */
function hashCountry(value: string): string {
  const clean = value.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (clean === "brasil" || clean === "brazil" || clean === "br") {
    return sha256Hash("br");
  }
  return sha256Hash(clean.slice(0, 2));
}

/**
 * Determina deterministicamente o estado brasileiro (UF de 2 letras) a partir do CEP (8 dígitos).
 * Baseado na divisão postal oficial dos Correios do Brasil.
 */
export function getStateFromZip(zip?: string | null): string | null {
  if (!zip) return null;
  const digits = zip.replace(/\D/g, "");
  if (digits.length < 5) return null;
  const prefix = parseInt(digits.slice(0, 5), 10);

  if (prefix >= 1000 && prefix <= 19999) return "sp";
  if (prefix >= 20000 && prefix <= 28999) return "rj";
  if (prefix >= 29000 && prefix <= 29999) return "es";
  if (prefix >= 30000 && prefix <= 39999) return "mg";
  if (prefix >= 40000 && prefix <= 48999) return "ba";
  if (prefix >= 49000 && prefix <= 49999) return "se";
  if (prefix >= 50000 && prefix <= 56999) return "pe";
  if (prefix >= 57000 && prefix <= 57999) return "al";
  if (prefix >= 58000 && prefix <= 58999) return "pb";
  if (prefix >= 59000 && prefix <= 59999) return "rn";
  if (prefix >= 60000 && prefix <= 63999) return "ce";
  if (prefix >= 64000 && prefix <= 64999) return "pi";
  if (prefix >= 65000 && prefix <= 65999) return "ma";
  if (prefix >= 66000 && prefix <= 68899) return "pa";
  if (prefix >= 68900 && prefix <= 68999) return "ap";
  if (prefix >= 69000 && prefix <= 69299) return "am";
  if (prefix >= 69300 && prefix <= 69399) return "rr";
  if (prefix >= 69400 && prefix <= 69899) return "am";
  if (prefix >= 69900 && prefix <= 69999) return "ac";
  if (prefix >= 70000 && prefix <= 72799) return "df";
  if (prefix >= 72800 && prefix <= 72999) return "go";
  if (prefix >= 73000 && prefix <= 73699) return "df";
  if (prefix >= 73700 && prefix <= 76799) return "go";
  if (prefix >= 76800 && prefix <= 76999) return "ro";
  if (prefix >= 77000 && prefix <= 77999) return "to";
  if (prefix >= 78000 && prefix <= 78899) return "mt";
  if (prefix >= 79000 && prefix <= 79999) return "ms";
  if (prefix >= 80000 && prefix <= 87999) return "pr";
  if (prefix >= 88000 && prefix <= 89999) return "sc";
  if (prefix >= 90000 && prefix <= 99999) return "rs";

  return null;
}

/**
 * Data de nascimento em formato YYYYMMDD → hasheia.
 * Meta aceita: "19900115" → SHA-256.
 */
function hashDateOfBirth(dob: string): string {
  return sha256Hash(dob.replace(/\D/g, ""));
}

/**
 * Gênero: "m" ou "f" em lowercase → hasheia.
 */
function hashGender(gender: string): string {
  const g = gender.trim().toLowerCase();
  if (g === "male" || g === "m") return sha256Hash("m");
  if (g === "female" || g === "f") return sha256Hash("f");
  return sha256Hash(g);
}

/**
 * Telefone no padrão internacional (E.164 com DDI 55 para números brasileiros de 10 ou 11 dígitos).
 * Devolve o hash com DDI e, quando o número veio sem DDI, também o hash sem ele (a Meta casa com qualquer um).
 */
export function buildPhoneHashes(phone?: string | null): string[] {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return [];
  const primary = digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
  const hashes = [sha256Hash(primary)];
  if (primary !== digits) hashes.push(sha256Hash(digits));
  return hashes;
}

/**
 * external_id: o MESMO conjunto de identificadores em todos os eventos do visitante (PageView até Purchase),
 * para a Meta ligar o funil inteiro à mesma pessoa. Nunca usa order_id (é a transação, não o comprador).
 *   visitor:<track_id>  → existe desde o primeiro PageView
 *   customer:<e-mail>   → entra assim que o visitante se identifica
 *   customer:<id/CPF>   → id do cliente na plataforma, quando existe
 */
export function buildExternalIds(p: {
  trackId?: string | null;
  email?: string | null;
  phone?: string | null;
  externalId?: string | null;
  fbp?: string | null;
}): string[] {
  const ids: string[] = [];
  const add = (raw?: string | null) => {
    const v = (raw || "").trim();
    if (!v) return;
    const h = sha256Hash(v);
    if (!ids.includes(h)) ids.push(h);
  };
  const email = (p.email || "").trim().toLowerCase();
  const phoneDigits = (p.phone || "").replace(/\D/g, "");
  if (p.trackId) add(`visitor:${p.trackId}`);
  else if (p.fbp) add(`visitor:${p.fbp}`);
  if (email.includes("@")) add(`customer:${email}`);
  else if (phoneDigits) add(`customer:${phoneDigits}`);
  if (p.externalId && !String(p.externalId).startsWith("visitor:")) add(`customer:${String(p.externalId).trim().toLowerCase()}`);
  return ids;
}

export interface UserDataInput {
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  /** Nome completo, quando a origem não separa nome e sobrenome */
  fullName?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  externalId?: string | null;
  trackId?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  client_ip?: string | null;
  client_user_agent?: string | null;
}

/**
 * ÚNICO ponto que monta e criptografa (SHA-256) o user_data da Meta.
 * Usado por TODOS os caminhos (navegador, buffer, liberação do buffer, Zedy/Shopify, Purchase),
 * para que o mesmo dado gere sempre o mesmo hash.
 * fbp, fbc, IP e user agent seguem SEM hash, como a Meta exige.
 */
export function buildUserData(i: UserDataInput): MetaEvent["user_data"] {
  const ud: MetaEvent["user_data"] = {};

  const email = (i.email || "").trim();
  if (email) {
    const h = hashEmail(email);
    if (h) ud.em = [h];
  }

  const ph = buildPhoneHashes(i.phone);
  if (ph.length) ud.ph = ph;

  // Primeiro nome = só a primeira palavra; sobrenome só se existir e for diferente (nada de dado inventado)
  const nameWords = (i.firstName || i.fullName || "").trim().split(/\s+/).filter(Boolean);
  const first = nameWords[0] || "";
  if (first) ud.fn = [hashName(first)];
  let lastRaw = (i.lastName || "").trim();
  if (!lastRaw && nameWords.length > 1) lastRaw = nameWords.slice(1).join(" ");
  if (lastRaw && lastRaw.toLowerCase() !== first.toLowerCase()) ud.ln = [hashName(lastRaw)];

  if (i.city && i.city.trim()) ud.ct = [hashCity(i.city)];
  const state = (i.state || "").trim() || getStateFromZip(i.zip);
  if (state) ud.st = [hashState(state)];
  if (i.zip && i.zip.replace(/\D/g, "")) ud.zp = [hashZip(i.zip)];

  // Loja brasileira: sem país informado, assume BR
  const cHash = hashCountry((i.country || "").trim() || "br");
  ud.country = [cHash];
  ud.co = [cHash];

  if (i.dateOfBirth && i.dateOfBirth.replace(/\D/g, "")) ud.db = [hashDateOfBirth(i.dateOfBirth)];
  if (i.gender && i.gender.trim()) ud.ge = [hashGender(i.gender)];

  const ext = buildExternalIds({ trackId: i.trackId, email, phone: i.phone, externalId: i.externalId, fbp: i.fbp });
  if (ext.length) ud.external_id = ext;

  if (i.fbp) ud.fbp = i.fbp;
  if (i.fbc) ud.fbc = i.fbc;
  if (i.client_ip) ud.client_ip_address = i.client_ip;
  if (i.client_user_agent) ud.client_user_agent = i.client_user_agent;
  return ud;
}

/**
 * Qualidade de correspondência estimada (0-100) pelos sinais presentes.
 * Pesos aproximam a importância de cada sinal para a Meta.
 */
export function calculateEmq(userDataKeys: string[]): number {
  const weights: Record<string, number> = {
    em: 20, ph: 15, fbp: 15, fbc: 10, external_id: 10,
    fn: 5, ln: 5, ct: 5, st: 5, zp: 4, co: 3, country: 0, db: 2, ge: 1,
    client_ip_address: 0, client_user_agent: 0,
  };
  let score = 0;
  for (const key of userDataKeys) score += weights[key] || 0;
  return Math.min(Math.round(score), 100);
}

/** Campos que NUNCA podem ir dentro de custom_data (dado pessoal sem hash ou interno do ATM). */
const FORBIDDEN_CUSTOM_KEYS = new Set([
  "customer_email", "customer_phone", "customer_name", "email", "phone", "first_name", "last_name",
  "firstName", "lastName", "fbp", "fbc", "client_ip", "client_user_agent", "event_source_url",
  "track_id", "order_details", "user_data",
]);

/** Tira de custom_data qualquer dado pessoal ou interno e valores vazios. */
export function sanitizeCustomData(cd?: Record<string, any> | null): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(cd || {})) {
    if (FORBIDDEN_CUSTOM_KEYS.has(k)) continue;
    if (v === undefined || v === null || v === "") continue;
    out[k] = v;
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tipos Públicos
// ─────────────────────────────────────────────────────────────────────────────

export type BrowserEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "AddPaymentInfo"
  | "Purchase"
  | "Search"
  | "Lead"
  | "CompleteRegistration"
  | "Subscribe"
  | "StartTrial";

export interface BrowserEventSession {
  // Cookies do browser — NÃO hasheados (regra Meta + CEREBRO_TECNICO)
  fbp?: string | null;
  fbc?: string | null;
  // IP e UA do comprador capturados no momento da sessão
  client_ip?: string | null;
  client_user_agent?: string | null;
  // Identificador da visita: vira external_id (hash) e liga todos os eventos da mesma pessoa
  track_id?: string | null;
}

/**
 * Dados do usuário enriquecidos que podem ser coletados no browser
 * (ex: via formulário de checkout, login de cliente, etc.)
 * Todos os campos de PII serão normalizados e hasheados com SHA-256.
 */
export interface BrowserUserData {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  dateOfBirth?: string; // formato YYYYMMDD ou ISO
  gender?: string;      // "m", "f", "male", "female"
  externalId?: string;  // customer ID do sistema
  fbp?: string;         // Facebook Browser ID (cookie 1st-party _fbp)
  fbc?: string;         // Facebook Click ID (cookie 1st-party _fbc)
}

export interface BrowserEventCustomData {
  content_ids?: string[];
  content_name?: string;
  content_category?: string;
  content_type?: string;
  value?: number;
  currency?: string;
  num_items?: number;
  order_id?: string;
  search_string?: string;
  [key: string]: any;
}

// ─────────────────────────────────────────────────────────────────────────────
// Evento de Purchase (Server-side — Webhook Shopify/Zedy)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Normaliza e monta o payload Meta CAPI para eventos de Purchase via servidor.
 * Aplica hashing SHA-256 completo em todos os campos PII conforme exige a Meta.
 */
export function buildMetaPurchaseEvent(
  order: NormalizedOrder,
  session: {
    fbp?: string | null;
    fbc?: string | null;
    client_ip?: string | null;
    client_user_agent?: string | null;
    event_source_url?: string | null;
  }
): MetaEvent {
  const eventId = `Purchase_${order.orderId}`;
  const eventTime = order.timestamps.paid
    ? Math.floor(new Date(order.timestamps.paid).getTime() / 1000)
    : Math.floor(Date.now() / 1000);

  // user_data completo (SHA-256 nos dados pessoais), igual ao dos eventos de funil
  const user_data = buildUserData({
    email: order.customer.email,
    phone: order.customer.phone,
    firstName: order.customer.firstName,
    lastName: order.customer.lastName,
    city: order.address?.city,
    state: order.address?.state,
    zip: order.address?.zip,
    country: order.address?.country,
    externalId: order.customer.externalId,
    trackId: order.trackId,
    fbp: session.fbp,
    fbc: session.fbc,
    client_ip: session.client_ip,
    client_user_agent: session.client_user_agent,
  });

  // Custom data
  const content_ids = order.products.map(p => p.id);
  const contents = order.products.map(p => ({
    id: p.id,
    quantity: p.quantity,
    item_price: p.price,
  }));
  const num_items = order.products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  const content_name = order.products.map(p => p.name).filter(Boolean).join(", ").slice(0, 200);

  return {
    event_name: "Purchase",
    event_time: eventTime,
    event_id: eventId,
    event_source_url: session.event_source_url || order.trackingParams.event_source_url || "",
    action_source: "website",
    user_data,
    custom_data: {
      value: order.value,
      currency: order.currency || "BRL",
      content_type: "product",
      content_ids,
      contents,
      ...(num_items > 0 ? { num_items } : {}),
      ...(content_name ? { content_name } : {}),
      order_id: order.orderId,
      utm_source: order.trackingParams.utm_source,
      utm_medium: order.trackingParams.utm_medium,
      utm_campaign: order.trackingParams.utm_campaign,
      utm_content: order.trackingParams.utm_content,
      utm_term: order.trackingParams.utm_term,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Eventos de Funil (Browser-side — PageView, ViewContent, AddToCart, etc.)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Constrói um evento de funil para envio à CAPI via browser.
 *
 * Aplica SHA-256 em TODOS os campos PII disponíveis (email, phone, nome,
 * cidade, estado, CEP, país, data de nascimento, gênero, external_id).
 *
 * Regras do CEREBRO_TECNICO.md:
 * - fbp e fbc NÃO são hasheados — enviados como recebidos do cookie
 * - client_ip e client_user_agent vêm da sessão (captura do browser)
 * - Nunca fabricar fbc se não foi coletado no clique original
 */
export function buildBrowserEvent(
  eventName: BrowserEventName,
  eventId: string,
  eventSourceUrl: string,
  session: BrowserEventSession,
  userData: BrowserUserData = {},
  customData?: BrowserEventCustomData
): MetaEvent {
  const eventTime = Math.floor(Date.now() / 1000);

  // user_data completo (SHA-256 nos dados pessoais), igual ao de todos os outros caminhos
  const user_data = buildUserData({
    ...userData,
    trackId: session.track_id,
    fbp: session.fbp || userData.fbp,
    fbc: session.fbc || userData.fbc,
    client_ip: session.client_ip,
    client_user_agent: session.client_user_agent,
  });

  // Custom data com defaults (sem dado pessoal e sem campos internos)
  let builtCustomData: MetaEvent["custom_data"] | undefined;
  const cleanCustom = sanitizeCustomData(customData as Record<string, any> | undefined);
  if (Object.keys(cleanCustom).length > 0) {
    builtCustomData = {
      content_type: "product",
      currency: "BRL",
      ...cleanCustom,
    };
    // Remove campos null/undefined
    Object.keys(builtCustomData).forEach(key => {
      if (builtCustomData![key] === undefined || builtCustomData![key] === null) {
        delete builtCustomData![key];
      }
    });
  }

  return {
    event_name: eventName,
    event_time: eventTime,
    event_id: eventId,
    event_source_url: eventSourceUrl,
    action_source: "website",
    user_data,
    custom_data: builtCustomData,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Utilitário: Calcular quais sinais UserData estão presentes (para Health Score)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retorna a lista de chaves de user_data presentes no evento (para log de auditoria).
 */
export function getUserDataKeys(user_data: MetaEvent["user_data"]): string[] {
  return Object.keys(user_data).filter(
    k => user_data[k as keyof typeof user_data] !== undefined
  );
}
