"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/contexts/StoreContext";
import { RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader, Panel, KpiStrip, KpiCell, Kpi, Segmented, selectClass, BarRow, Hint, Skeleton } from "@/components/ui";
import Link from "next/link";
import DailyChart, { type DailyPoint } from "@/components/dashboard/DailyChart";

/** Detalhe do P&L devolvido por /api/v1/dashboard/metrics (custos de info e app). */
interface PnlBreakdown {
  project_type: "ecommerce" | "infoproduct" | "app";
  gateway_fees: number;
  operational_taxes: number;
  affiliate: number;
  coproduction: number;
  refunds: number;
  refund_loss: number;
  refunds_count: number;
  renewal_revenue: number;
  renewals_count: number;
  cogs: number;
  fees_configured: boolean;
  fees_estimated: boolean;
  refunds_and_renewals_included: boolean;
}

interface DashboardMetrics {
  gross_revenue?: number;
  net_revenue: number;
  ad_spend: number;
  ad_spend_original: number;
  profit: number;
  roas: number;
  pending_sales_value: number;
  margin: number;
  taxes: number;
  roi: number;
  cpa: number;
  refund_rate: number;
  arpu: number;
  chargeback_rate: number;
  approval_rate: number;
  impressions: number;
  clicks: number;
  total_orders: number;
}

interface PaymentMethods {
  total: number;
  pix: { count: number; percent: number };
  card: { count: number; percent: number };
  boleto: { count: number; percent: number };
}

interface TopProduct {
  name: string;
  quantity: number;
  revenue: number;
  orders: number;
}

interface TrafficSource {
  name: string;
  count: number;
  percent: number;
}

/* ── Main Page ─────────────────────────────────────────────── */
export default function DashboardResumoPage() {
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [datePreset, setDatePreset] = useState("today");
  const [selectedAccountId, setSelectedAccountId] = useState("all");
  const { activeStore } = useStore();
  const [pnl, setPnl] = useState<PnlBreakdown | null>(null);

  const [metrics, setMetrics] = useState<DashboardMetrics>({
    net_revenue: 0,
    ad_spend: 0,
    ad_spend_original: 0,
    profit: 0,
    roas: 0,
    pending_sales_value: 0,
    margin: 0,
    taxes: 0,
    roi: 0,
    cpa: 0,
    refund_rate: 0.0,
    arpu: 0,
    chargeback_rate: 0.0,
    approval_rate: 0.0,
    impressions: 0,
    clicks: 0,
    total_orders: 0,
  });

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethods>({
    total: 0,
    pix: { count: 0, percent: 0 },
    card: { count: 0, percent: 0 },
    boleto: { count: 0, percent: 0 },
  });

  const [trafficSources, setTrafficSources] = useState<TrafficSource[]>([
    { name: "MetaAds", count: 0, percent: 0 },
    { name: "iq", count: 0, percent: 0 },
    { name: "N/A", count: 0, percent: 0 },
  ]);

  const [daily, setDaily] = useState<DailyPoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [availableAccounts, setAvailableAccounts] = useState<Array<{ id: string; name: string }>>([]);
  const [usdBrlRate, setUsdBrlRate] = useState(5.1627);

  const loadData = async (silent = false, forceRefresh = false) => {
    if (!activeStore) return;
    if (!silent) setLoading(true);
    else setIsRefreshing(true);

    try {
      const refreshParam = forceRefresh ? "&refresh=true" : "";
      const res = await fetch(
        `/api/v1/dashboard/metrics?date_preset=${datePreset}&ad_account_id=${selectedAccountId}&store_id=${activeStore.id}${refreshParam}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          if (data.metrics) setMetrics(data.metrics);
          setPnl(data.pnl || null);
          if (data.payment_methods) setPaymentMethods(data.payment_methods);
          if (data.traffic_sources) setTrafficSources(data.traffic_sources);
          setDaily(Array.isArray(data.daily) ? data.daily : []);
          setTopProducts(Array.isArray(data.top_products) ? data.top_products : []);
          if (data.available_accounts) setAvailableAccounts(data.available_accounts);
          if (data.usdBrlRate) setUsdBrlRate(data.usdBrlRate);
        }
      }
    } catch (e) {
      console.error("[Dashboard] Erro:", e);
    } finally {
      if (!silent) setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, [datePreset, selectedAccountId, activeStore]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      loadData(true);
    }, 45000);
    return () => clearInterval(interval);
  }, [datePreset, selectedAccountId, activeStore]);

  const fmt = (v: number) =>
    `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const gross = metrics.gross_revenue || metrics.net_revenue + metrics.taxes;
  const isInfoOrApp = !!pnl && pnl.project_type !== "ecommerce";
  const profitParts = [
    `Vendido (${fmt(gross)})`,
    `Ads (${fmt(metrics.ad_spend)})`,
    `Taxas (${fmt(metrics.taxes)})`,
  ];
  if (pnl) {
    if (pnl.operational_taxes) profitParts.push(`Impostos (${fmt(pnl.operational_taxes)})`);
    if (pnl.affiliate) profitParts.push(`Afiliados (${fmt(pnl.affiliate)})`);
    if (pnl.coproduction) profitParts.push(`Coprodução (${fmt(pnl.coproduction)})`);
    if (pnl.refund_loss) profitParts.push(`Reembolsos (${fmt(pnl.refund_loss)})`);
    if (pnl.cogs) profitParts.push(`Produto (${fmt(pnl.cogs)})`);
  }
  const profitTooltip = `${profitParts.join(" − ")} = ${fmt(metrics.profit)}`;

  // Cascata do lucro: do vendido até o lucro, item por item.
  const waterfall: { label: string; value: number }[] = [
    { label: "Anúncios", value: metrics.ad_spend },
    { label: "Taxas do gateway", value: metrics.taxes },
  ];
  if (pnl) {
    if (pnl.operational_taxes) waterfall.push({ label: "Impostos", value: pnl.operational_taxes });
    if (pnl.affiliate) waterfall.push({ label: "Afiliados", value: pnl.affiliate });
    if (pnl.coproduction) waterfall.push({ label: "Coprodução", value: pnl.coproduction });
    if (pnl.refund_loss) waterfall.push({ label: "Reembolsos", value: pnl.refund_loss });
    if (pnl.cogs) waterfall.push({ label: "Custo do produto", value: pnl.cogs });
  }
  const wfMax = Math.max(gross, 1);
  const profitPositive = metrics.profit >= 0;
  const pay = paymentMethods;
  const payRows = [
    { label: "Pix", count: pay.pix.count, percent: pay.pix.percent, color: "#22d3ee" },
    { label: "Cartão", count: pay.card.count, percent: pay.card.percent, color: "#f472b6" },
    { label: "Boleto", count: pay.boleto.count, percent: pay.boleto.percent, color: "#facc15" },
  ];

  const periodOptions = [
    { value: "today", label: "Hoje" },
    { value: "yesterday", label: "Ontem" },
    { value: "last_7d", label: "7 dias" },
    { value: "last_30d", label: "30 dias" },
    { value: "last_60d", label: "60 dias" },
    { value: "this_month", label: "Este mês" },
  ];

  return (
    <div className="max-w-[1400px] mx-auto pb-20 space-y-4 fade-in">
      <PageHeader
        title="Resumo"
        subtitle={activeStore?.name || "Selecione um projeto"}
        actions={
          <button
            onClick={() => loadData(true, true)}
            disabled={isRefreshing}
            className="btn-secondary"
          >
            <RotateCw size={13} className={isRefreshing ? "animate-spin" : ""} />
            Atualizar
          </button>
        }
      />

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        <Segmented label="Período" value={datePreset} onChange={setDatePreset} options={periodOptions} />
        <select
          aria-label="Conta de anúncio"
          value={selectedAccountId}
          onChange={(e) => setSelectedAccountId(e.target.value)}
          className={selectClass}
        >
          <option value="all">Todas as contas de anúncio</option>
          {availableAccounts.map((acc) => (
            <option key={acc.id} value={acc.id}>{acc.name}</option>
          ))}
        </select>
        {loading && <span className="text-[12px] text-[#6b8792]">Carregando…</span>}
      </div>

      {/* KPIs principais */}
      <KpiStrip cols={4}>
        <KpiCell
          size="lg"
          label="Vendido (pago)"
          tone="cyan"
          trend={daily.map((d) => d.revenue)}
          value={loading ? <Skeleton className="h-7 w-28" /> : fmt(gross)}
          sub={`Líquido ${fmt(metrics.net_revenue)}`}
          hint="Faturamento bruto em pedidos aprovados (PIX, cartão e boleto pagos)."
        />
        <KpiCell
          size="lg"
          label="Gasto com anúncios"
          tone="pink"
          trend={daily.map((d) => d.spend)}
          value={loading ? <Skeleton className="h-7 w-28" /> : fmt(metrics.ad_spend)}
          sub={`USD 1 = R$ ${usdBrlRate.toFixed(2)}`}
        />
        <KpiCell
          size="lg"
          label="ROAS"
          value={loading ? <Skeleton className="h-7 w-16" /> : `${metrics.roas.toFixed(2)}x`}
          sub={`ROI ${metrics.roi.toFixed(2)}x`}
          tone={metrics.roas > 0 && metrics.roas < 1 ? "negative" : "yellow"}
          trend={daily.map((d) => (d.spend > 0 ? d.revenue / d.spend : 0))}
        />
        <KpiCell
          size="lg"
          label="Lucro líquido"
          value={loading ? <Skeleton className="h-7 w-28" /> : profitPositive ? `+${fmt(metrics.profit)}` : fmt(metrics.profit)}
          sub={`Margem ${metrics.margin.toFixed(1)}%`}
          tone={profitPositive ? "lime" : "negative"}
          hint={profitTooltip}
        />
      </KpiStrip>

      {isInfoOrApp && pnl && !pnl.fees_configured && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border border-[#facc15]/25 bg-[#facc15]/[0.06] text-[13px] text-[#fde68a]">
          <span>Nenhum custo cadastrado: o lucro está sem taxa do gateway, imposto, afiliado e coprodução.</span>
          <Link href="/dashboard/settings/costs" className="btn-secondary">Cadastrar custos</Link>
        </div>
      )}

      <Panel
        title="Faturamento x gasto com anúncios"
        description="Por dia no período"
        action={
          <div className="flex items-center gap-4 text-[12px] text-[#8ba4ae]">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-[#22d3ee] shadow-[0_0_6px_#22d3ee]" />Faturamento</span>
            <span className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-[#f472b6]" />Gasto</span>
          </div>
        }
      >
        <DailyChart data={daily} />
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Cascata do lucro */}
        <Panel
          className="lg:col-span-3"
          title="De onde vem o lucro"
          description="Do valor vendido, o que sai até sobrar o lucro"
        >
          <div className="space-y-2.5">
            <WaterRow label="Vendido" value={fmt(gross)} width={100} offset={0} color="#22d3ee" />
            {(() => {
              let acc = gross;
              return waterfall.map((w) => {
                const offset = Math.max(0, ((acc - w.value) / wfMax) * 100);
                const width = Math.min(100, (w.value / wfMax) * 100);
                acc -= w.value;
                return <WaterRow key={w.label} label={w.label} value={`− ${fmt(w.value)}`} width={width} offset={offset} color="#f472b6" muted />;
              });
            })()}
            <div className="border-t border-[#0f2a33] pt-2.5">
              <WaterRow
                label="Lucro"
                value={profitPositive ? fmt(metrics.profit) : `− ${fmt(Math.abs(metrics.profit))}`}
                width={Math.min(100, (Math.abs(metrics.profit) / wfMax) * 100)}
                offset={0}
                color={profitPositive ? "#a3e635" : "#ff4d6d"}
                strong
              />
            </div>
          </div>
          {pnl?.fees_estimated && (
            <p className="text-[12px] text-[#6b8792] mt-4 flex items-center gap-1.5">
              Taxas estimadas (9,9% no Pix e 15% no cartão).
              <Link href="/dashboard/settings/costs" className="text-[#67e8f9] hover:underline">Cadastrar as reais</Link>
            </p>
          )}
        </Panel>

        {/* Indicadores */}
        <Panel className="lg:col-span-2" title="Indicadores" bodyClassName="p-0">
          <dl className="divide-y divide-[#0f2a33]">
            {[
              { k: "CPA", v: fmt(metrics.cpa) },
              { k: "Ticket médio (ARPU)", v: fmt(metrics.arpu) },
              { k: "Vendas pendentes", v: fmt(metrics.pending_sales_value) },
              { k: "Aprovação no cartão", v: `${metrics.approval_rate.toFixed(1)}%` },
              { k: "Reembolso", v: `${metrics.refund_rate.toFixed(1)}%`, bad: metrics.refund_rate > 5 },
              { k: "Chargeback", v: `${metrics.chargeback_rate.toFixed(1)}%`, bad: metrics.chargeback_rate > 1 },
              { k: "Pedidos", v: String(metrics.total_orders ?? 0) },
            ].map((r) => (
              <div key={r.k} className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[13px] text-[#8ba4ae]">{r.k}</dt>
                <dd className={cn("num text-[13px] font-medium", r.bad ? "text-[#ff4d6d]" : "text-[#f2f3f5]")}>{r.v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>

      {/* Custos de infoproduto e app */}
      {isInfoOrApp && pnl && (
        <KpiStrip cols={pnl.project_type === "app" ? 5 : 4}>
          <KpiCell label="Impostos" value={fmt(pnl.operational_taxes)} hint="Impostos cadastrados em Custos & Taxas." />
          <KpiCell label="Afiliados" value={fmt(pnl.affiliate)} hint="Comissão de afiliado: % sobre o valor depois da taxa do gateway." />
          <KpiCell label="Coprodução" value={fmt(pnl.coproduction)} hint="Parte do coprodutor: % sobre o que sobra depois da taxa e do afiliado." />
          <KpiCell
            label="Reembolsos"
            value={pnl.refunds_and_renewals_included ? fmt(pnl.refunds) : "—"}
            sub={pnl.refunds_and_renewals_included ? `${pnl.refunds_count} no período · −${fmt(pnl.refund_loss)} no lucro` : "Só com todas as contas"}
            tone={pnl.refunds > 0 ? "negative" : "default"}
            hint="Valor devolvido no período. No lucro sai o valor menos a parte do afiliado e do coprodutor, que também é estornada."
          />
          {pnl.project_type === "app" && (
            <KpiCell
              label="Renovações"
              value={pnl.refunds_and_renewals_included ? fmt(pnl.renewal_revenue) : "—"}
              sub={pnl.refunds_and_renewals_included ? `${pnl.renewals_count} cobrança(s) · já no vendido` : "Só com todas as contas"}
              tone="accent"
              hint="Cobranças de renovação no período. Entram no valor vendido e no lucro, mas não vão para a Meta como compra nova."
            />
          )}
        </KpiStrip>
      )}

      {/* Produtos mais vendidos */}
      <Panel
        title="Produtos mais vendidos"
        description="Pedidos pagos no período, de todas as contas"
        bodyClassName="p-0"
      >
        {topProducts.length === 0 ? (
          <p className="text-[13px] text-[#6b8792] py-8 text-center">
            {loading ? "Carregando…" : "Nenhum produto vendido no período."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-8">#</th>
                  <th>Produto</th>
                  <th className="text-right">Unidades</th>
                  <th className="text-right">Pedidos</th>
                  <th className="text-right">Faturamento</th>
                  <th className="w-[28%] hidden md:table-cell">Participação</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const total = topProducts.reduce((t, p) => t + p.revenue, 0) || 1;
                  return topProducts.map((p, i) => {
                    const share = (p.revenue / total) * 100;
                    return (
                      <tr key={p.name}>
                        <td className="num text-[#6b8792]">{i + 1}</td>
                        <td className="text-[#f2f3f5] font-medium max-w-[280px] truncate" title={p.name}>{p.name}</td>
                        <td className="num text-right">{p.quantity}</td>
                        <td className="num text-right">{p.orders}</td>
                        <td className="num text-right text-[#f2f3f5] font-medium">{fmt(p.revenue)}</td>
                        <td className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-[#0f1b26] rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${share}%`, background: NEON[i % NEON.length], boxShadow: `0 0 6px ${NEON[i % NEON.length]}` }} />
                            </div>
                            <span className="num text-[12px] text-[#6b8792] w-9 text-right">{share.toFixed(0)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* Pagamento + fonte */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Panel title="Vendas por pagamento" action={<span className="num text-[12px] text-[#8ba4ae]">{pay.total} vendas</span>}>
          {pay.total === 0 ? (
            <p className="text-[13px] text-[#6b8792] py-6 text-center">Nenhuma venda no período.</p>
          ) : (
            <>
              <div className="flex h-2 rounded-full overflow-hidden bg-[#0f1b26] mb-4" role="img" aria-label="Divisão das vendas por forma de pagamento">
                {payRows.map((r) => r.percent > 0 && <div key={r.label} style={{ width: `${r.percent}%`, background: r.color }} />)}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {payRows.map((r) => (
                  <div key={r.label}>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#8ba4ae]">
                      <span className="w-2 h-2 rounded-sm" style={{ background: r.color }} />
                      {r.label}
                    </div>
                    <div className="num text-[17px] font-semibold text-[#f2f3f5] mt-1">{r.percent.toFixed(0)}%</div>
                    <div className="num text-[12px] text-[#6b8792]">{r.count} vendas</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel title="Vendas por fonte" action={<Hint text="De onde veio cada venda, pela UTM gravada na visita." />}>
          {trafficSources.every((s) => s.count === 0) ? (
            <p className="text-[13px] text-[#6b8792] py-6 text-center">Nenhuma venda no período.</p>
          ) : (
            <div className="space-y-3.5">
              {trafficSources.map((src) => (
                <BarRow key={src.name} label={src.name} value={src.count} percent={src.percent} />
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

const NEON = ["#22d3ee", "#f472b6", "#facc15", "#a3e635", "#c084fc"];

function WaterRow({
  label,
  value,
  width,
  offset,
  color,
  muted,
  strong,
}: {
  label: string;
  value: string;
  width: number;
  offset: number;
  color: string;
  muted?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="grid grid-cols-[110px_1fr_auto] sm:grid-cols-[140px_1fr_130px] items-center gap-3">
      <span className={cn("text-[13px] truncate", strong ? "text-[#f2f3f5] font-medium" : "text-[#8ba4ae]")}>{label}</span>
      <div className="relative h-5 bg-[#0b141e] rounded-[3px] overflow-hidden">
        <div
          className="absolute inset-y-0 rounded-[3px] transition-all duration-500"
          style={{ left: `${offset}%`, width: `${Math.max(width, width > 0 ? 0.6 : 0)}%`, background: color, opacity: muted ? 0.9 : 1 }}
        />
      </div>
      <span className={cn("num text-[13px] text-right whitespace-nowrap", strong ? "font-semibold text-[#f2f3f5]" : muted ? "text-[#aac2ca]" : "text-[#f2f3f5]")}>{value}</span>
    </div>
  );
}
