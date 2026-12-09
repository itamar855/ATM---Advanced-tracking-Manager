import Link from "next/link";
import {
  Zap,
  Shield,
  BarChart3,
  Target,
  ArrowRight,
  CheckCircle2,
  Activity,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#020306]">
      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="fixed top-0 w-full z-50 bg-[#020306]/70 border-b border-[#0f2a33]">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#22d3ee] flex items-center justify-center shadow-lg">
              <Zap size={14} className="text-white" />
            </div>
            <span className="text-[15px] font-semibold text-white tracking-tight">ATM</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-[13px] font-medium text-[#8ba4ae] hover:text-[#e6e7ea] transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-1.5 text-[13px] font-semibold px-3.5 py-2 bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] rounded-xl transition-all"
            >
              Começar Grátis
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="pt-36 pb-24 px-6 relative overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-[#22d3ee]/[0.06] blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-32 left-1/2 -translate-x-[60%] w-[300px] h-[300px] bg-[#a3e635]/[0.04] blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          {/* Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22d3ee]/[0.08] border border-[#22d3ee]/[0.15] mb-8">
            <Activity size={12} className="text-[#22d3ee]" />
            <span className="text-[11.5px] font-medium text-[#22d3ee]">
              Tracking Server-Side para Shopify
            </span>
          </div>

          <h1 className="text-[20px] font-semibold text-[#f2f3f5] tracking-tight leading-tight">
            Rastreie cada venda.{" "}
            <br />
            <span className="text-gradient">Maximize seu ROAS.</span>
          </h1>

          <p className="text-[17px] text-[#8ba4ae] max-w-2xl mx-auto mb-10 leading-relaxed">
            Conecte sua Shopify, rastreie cada conversão server-side e veja
            o lucro real de cada campanha Meta Ads — em tempo real.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-14">
            <Link
              href="/register"
              className="flex items-center gap-2 text-[14px] font-semibold px-6 py-3 bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] rounded-xl transition-all"
            >
              <Zap size={16} />
              Comece Agora — É Grátis
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-[14px] font-semibold px-6 py-3 bg-white/[0.06] hover:bg-white/[0.09] text-[#e6e7ea] border border-[#0f2a33] rounded-xl transition-all"
            >
              Ver Demo
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-[12px] text-[#6b8792]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-[#a3e635]" />
              Tracking CAPI Validado
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-[#a3e635]" />
              Deduplicação Inteligente
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-[#a3e635]" />
              Setup em 5 Minutos
            </span>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-24 px-6 border-t border-[#0f2a33]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-semibold num-mono text-white tracking-tight mb-3">
              Por que o ATM é diferente?
            </h2>
            <p className="text-[15px] text-[#8ba4ae] max-w-xl mx-auto leading-relaxed">
              Não somos apenas um tracker. Somos sua infraestrutura de sinais completa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FeatureCard
              icon={Target}
              title="Tracking Server-Side"
              description="Envie conversões diretamente à Meta via CAPI com IP e User-Agent reais do navegador. Imune a bloqueadores."
              accent="#22d3ee"
            />
            <FeatureCard
              icon={BarChart3}
              title="Dashboard de Lucro"
              description="Veja receita, gasto, lucro e ROAS real por campanha, adset e criativo. Com custos de produto integrados."
              accent="#a3e635"
            />
            <FeatureCard
              icon={Shield}
              title="Health Score"
              description="Score 0-100 para cada evento, mostrando cobertura de fbp, fbc, IP, UA, email, phone e endereço."
              accent="#facc15"
            />
            <FeatureCard
              icon={Activity}
              title="Event Lineage"
              description="Rastreie o caminho completo: Click → Sessão → Checkout → Pedido → CAPI → Meta aceita."
              accent="#22d3ee"
            />
            <FeatureCard
              icon={Zap}
              title="Dedup Inteligente"
              description="Browser e Server usam o mesmo event_id. A Meta deduplica automaticamente, sem inflar conversões."
              accent="#a3e635"
            />
            <FeatureCard
              icon={Shield}
              title="Detector de Duplicatas"
              description="Detecta automaticamente quando outra integração está enviando eventos server-side para o mesmo Pixel."
              accent="#ff4d6d"
            />
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────── */}
      <section className="py-24 px-6 border-t border-[#0f2a33]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-semibold num-mono text-white tracking-tight mb-4">
            Pronto para rastrear cada conversão?
          </h2>
          <p className="text-[15px] text-[#8ba4ae] mb-8 leading-relaxed">
            Configure em 5 minutos. Sem código. Sem complicação.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-[14px] font-semibold px-8 py-3.5 bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] rounded-xl transition-all"
          >
            <Zap size={16} />
            Começar Agora — Grátis
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="border-t border-[#0f2a33] py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#22d3ee] flex items-center justify-center">
              <Zap size={11} className="text-white" />
            </div>
            <span className="text-[13px] font-semibold text-[#aac2ca]">ATM</span>
          </div>
          <p className="text-[11.5px] text-[#6b8792]">
            © 2026 ATM — Advanced Tracking Manager. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  accent,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  accent: string;
}) {
  return (
    <div className="bg-[#070d14] border border-[#0f2a33] rounded-xl p-6 hover:border-white/[0.10] hover:bg-[#0a121b] transition-all group relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px from-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-105"
        style={{ background: `${accent}18`, border: `1px solid ${accent}20` }}
      >
        <Icon size={17} style={{ color: accent }} />
      </div>
      <h3 className="text-[14px] font-semibold text-[#e6e7ea] mb-2 tracking-tight">{title}</h3>
      <p className="text-[12.5px] text-[#8ba4ae] leading-relaxed">{description}</p>
    </div>
  );
}
