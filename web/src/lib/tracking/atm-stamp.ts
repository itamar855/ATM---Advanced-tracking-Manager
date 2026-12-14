/**
 * Carimbo do ATM no utm_term. Checkouts externos (ex.: Zedy) descartam track_id/fbp/fbc mas repassam utm_term,
 * então o pixel acrescenta "atm_<track_id>" ao final dele:
 *   utm_term vazio            → "atm_<id>"
 *   utm_term "120257188906…"  → "120257188906…~atm_<id>"
 */
const STAMP_RE = /(?:^|~)atm_([A-Za-z0-9_-]{16,80})$/;

/** Extrai o track_id do carimbo, olhando os candidatos em ordem. */
export function atmStampFrom(...candidates: unknown[]): string | undefined {
  for (const c of candidates) {
    const m = STAMP_RE.exec(String(c ?? "").trim());
    if (m) return m[1];
  }
  return undefined;
}

/** Devolve o utm_term sem o carimbo ("" se só havia o carimbo). */
export function stripAtmStamp(value: unknown): string {
  return String(value ?? "").trim().replace(STAMP_RE, "");
}
