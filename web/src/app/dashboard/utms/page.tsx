"use client";

import { useState } from "react";
import { Copy, Check, Tag, Sparkles, Info } from "lucide-react";

interface UtmPreset {
  id: string;
  title: string;
  badge?: string;
  description: string;
  where: string;
  params: string;
}

// Parâmetros prontos para colar. Sem domínio: a Meta e o Google acrescentam ao link do anúncio.
// As macros ({{...}} da Meta, {...} do Google) são trocadas pela própria plataforma ao exibir o anúncio.
const PRESETS: UtmPreset[] = [
  {
    id: "meta-completo",
    title: "Meta Ads — Rastreamento completo",
    badge: "Recomendado",
    description:
      "Traz nome e ID da campanha, do conjunto e do anúncio. É o que o ATM usa para ligar cada venda ao anúncio certo.",
    where: "Anúncio → Rastreamento → Parâmetros de URL (cole sem o ?)",
    params:
      "utm_source=facebook&utm_medium={{adset.name}}|{{adset.id}}&utm_campaign={{campaign.name}}|{{campaign.id}}&utm_content={{ad.name}}|{{ad.id}}",
  },
  {
    id: "meta-ids",
    title: "Meta Ads — Só IDs (mais curto)",
    description: "Versão enxuta, só com IDs. Boa se os nomes das campanhas forem muito longos.",
    where: "Anúncio → Rastreamento → Parâmetros de URL (cole sem o ?)",
    params:
      "utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}",
  },
  {
    id: "meta-posicionamento",
    title: "Meta Ads — Completo + posicionamento",
    description: "Igual ao completo, mais o posicionamento (Feed, Stories, Reels) no utm_term.",
    where: "Anúncio → Rastreamento → Parâmetros de URL (cole sem o ?)",
    params:
      "utm_source=facebook&utm_medium={{adset.name}}|{{adset.id}}&utm_campaign={{campaign.name}}|{{campaign.id}}&utm_content={{ad.name}}|{{ad.id}}&utm_term={{placement}}",
  },
  {
    id: "google",
    title: "Google Ads",
    description: "Modelo de rastreamento com as variáveis do Google (ValueTrack).",
    where: "Conta → Configurações → Opções de URL → Sufixo do URL final (cole sem o ?)",
    params:
      "utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={adgroupid}&utm_term={keyword}",
  },
  {
    id: "email",
    title: "E-mail marketing",
    description: "Para links dentro de e-mails. Acrescente ao final do link, depois de ? (ou & se o link já tiver ?).",
    where: "Final do link no e-mail",
    params: "utm_source=email&utm_medium=newsletter",
  },
  {
    id: "whatsapp",
    title: "WhatsApp / Orgânico",
    description: "Para links enviados por WhatsApp ou postados em redes sociais.",
    where: "Final do link compartilhado",
    params: "utm_source=whatsapp&utm_medium=social",
  },
];

const MACROS = [
  { v: "{{campaign.id}}", d: "ID da campanha" },
  { v: "{{campaign.name}}", d: "Nome da campanha" },
  { v: "{{adset.id}}", d: "ID do conjunto" },
  { v: "{{adset.name}}", d: "Nome do conjunto" },
  { v: "{{ad.id}}", d: "ID do anúncio" },
  { v: "{{ad.name}}", d: "Nome do anúncio" },
  { v: "{{placement}}", d: "Posicionamento" },
  { v: "{{site_source_name}}", d: "Plataforma (fb, ig...)" },
];

export default function UtmBuilderPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 2200);
    } catch {}
  };

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6 fade-in">
      <div>
        <h1 className="text-[20px] font-semibold text-[#f2f3f5] tracking-tight leading-tight flex items-center gap-2">
          <Tag size={20} className="text-[#22d3ee]" />
          UTMs prontas para copiar
        </h1>
        <p className="text-[13px] text-[#8ba4ae] mt-1">
          Copie o texto e cole no campo de parâmetros do anúncio. Não precisa informar o domínio da loja.
        </p>
      </div>

      <div className="space-y-4">
        {PRESETS.map((p) => {
          const isCopied = copiedId === p.id;
          return (
            <div key={p.id} className="bg-[#070d14] border border-[#0f2a33] rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2 flex-wrap">
                    {p.title}
                    {p.badge && (
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#22d3ee]/15 text-[#22d3ee] border border-[#22d3ee]/30">
                        {p.badge}
                      </span>
                    )}
                  </h3>
                  <p className="text-[12.5px] text-[#8ba4ae] mt-1">{p.description}</p>
                </div>
                <button
                  onClick={() => copy(p.id, p.params)}
                  className={`shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isCopied
                      ? "bg-[#a3e635]/20 text-[#a3e635] border border-[#a3e635]/30"
                      : "bg-[#22d3ee] text-[#04121a] hover:bg-[#67e8f9]"
                  }`}
                >
                  {isCopied ? <Check size={13} /> : <Copy size={13} />}
                  {isCopied ? "Copiado!" : "Copiar"}
                </button>
              </div>

              <code className="block bg-white/[0.03] border border-[#0f2a33] rounded-xl px-4 py-3 text-xs text-[#a3e635] break-all leading-relaxed font-mono select-all">
                {p.params}
              </code>

              <p className="text-[11.5px] text-[#6b8792] flex items-center gap-1.5">
                <Info size={12} className="shrink-0" />
                Onde colar: {p.where}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-[#070d14] border border-[#0f2a33] rounded-xl p-6 space-y-3.5">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Sparkles size={15} className="text-[#22d3ee]" />
          Variáveis dinâmicas do Meta Ads
        </h3>
        <p className="text-[12.5px] text-[#8ba4ae]">
          A Meta troca essas variáveis automaticamente quando o anúncio é exibido. Cole exatamente como estão, com as
          chaves duplas. A Meta não tem variável de conta de anúncios.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {MACROS.map(({ v, d }) => (
            <button
              key={v}
              onClick={() => copy(v, v)}
              className="text-left p-3 rounded-xl bg-white/[0.03] border border-[#0f2a33] space-y-1 hover:border-[#22d3ee]/40 transition-colors"
              title="Clique para copiar"
            >
              <code className="text-[11.5px] font-mono text-[#22d3ee] block">{v}</code>
              <p className="text-[11.5px] text-[#6b8792]">{copiedId === v ? "Copiado!" : d}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
