/**
 * Serviço de Cotação Cambial Oficial em Tempo Real
 * Converte USD -> BRL com a taxa de câmbio comercial do dia.
 */

let cachedRate: number | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos

export async function getUsdBrlRate(): Promise<number> {
  const now = Date.now();

  if (cachedRate && now - lastFetchTime < CACHE_TTL_MS) {
    return cachedRate;
  }

  // Fontes em ordem: AwesomeAPI (comercial) e, se falhar, open.er-api.com
  const sources: Array<{ url: string; read: (d: any) => number }> = [
    { url: "https://economia.awesomeapi.com.br/json/last/USD-BRL", read: (d) => Number(d?.USDBRL?.bid) },
    { url: "https://open.er-api.com/v6/latest/USD", read: (d) => Number(d?.rates?.BRL) },
  ];
  for (const src of sources) {
    try {
      const res = await fetch(src.url, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const rate = src.read(await res.json());
      if (rate && !isNaN(rate) && rate > 1 && rate < 20) {
        cachedRate = Math.round(rate * 10000) / 10000;
        lastFetchTime = now;
        return cachedRate;
      }
    } catch (e) {
      console.warn("[Currency] Erro ao buscar cotação USD/BRL em", src.url, e);
    }
  }

  // Fallback seguro se a API de câmbio falhar
  return cachedRate || 5.7;
}

export function convertToBrl(amount: number, currency: string, rate: number): number {
  if (!amount || isNaN(amount)) return 0;
  const curr = (currency || "BRL").toUpperCase();
  if (curr === "USD") {
    return Math.round(amount * rate * 100) / 100;
  }
  return Math.round(amount * 100) / 100;
}
