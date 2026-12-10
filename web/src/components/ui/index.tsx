"use client";

/**
 * Peças visuais comuns do painel (estilo Linear: preto neutro, um azul, borda fina).
 * Use estas em vez de montar card, título e KPI na mão em cada tela.
 */
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Título da página ─────────────────────────────────────── */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between flex-wrap gap-3">
      <div className="min-w-0">
        <h1 className="text-[20px] font-semibold text-[#f2f3f5] tracking-tight leading-tight">{title}</h1>
        {subtitle && <p className="text-[13px] text-[#8ba4ae] mt-1 truncate">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

/* ── Painel (card com título) ─────────────────────────────── */
export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("bg-[#070d14] border border-[#0f2a33] rounded-xl", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3 border-b border-[#0f2a33]">
          <div className="min-w-0">
            {title && <h2 className="text-[13px] font-semibold text-[#f2f3f5]">{title}</h2>}
            {description && <p className="text-[12px] text-[#6b8792] mt-0.5">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ── Dica (ícone com texto ao passar o mouse ou focar) ───── */
export function Hint({ text }: { text: string }) {
  return (
    <span className="group/tip relative inline-flex">
      <button type="button" aria-label={text} className="text-[#6b8792] hover:text-[#aac2ca] focus:text-[#aac2ca]">
        <Info size={12} />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-5 z-30 hidden group-hover/tip:block group-focus-within/tip:block w-60 bg-[#0f1b26] border border-[#17414c] text-[12px] text-[#c4c7cc] p-2.5 rounded-md leading-relaxed shadow-[0_8px_24px_rgba(0,0,0,0.5)] normal-case font-normal tracking-normal"
      >
        {text}
      </span>
    </span>
  );
}

/* ── KPI ──────────────────────────────────────────────────── */
export type Tone = "default" | "positive" | "negative" | "accent" | "muted" | "cyan" | "pink" | "yellow" | "lime";
const toneClass: Record<Tone, string> = {
  default: "text-[#e8faff]",
  positive: "glow-lime",
  negative: "glow-red",
  accent: "glow-cyan",
  muted: "text-[#8ba4ae]",
  cyan: "glow-cyan",
  pink: "glow-pink",
  yellow: "glow-yellow",
  lime: "glow-lime",
};
const toneColor: Partial<Record<Tone, string>> = {
  positive: "#a3e635", lime: "#a3e635", negative: "#ff4d6d", accent: "#22d3ee", cyan: "#22d3ee", pink: "#f472b6", yellow: "#facc15",
};

/** Mini gráfico de linha (tendência), sem eixos. */
export function Sparkline({ values, color = "#22d3ee", className }: { values: number[]; color?: string; className?: string }) {
  if (!values || values.length < 2) return null;
  const max = Math.max(...values), min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${36 - ((v - min) / span) * 32}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={cn("w-24 h-9", className)} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ filter: `drop-shadow(0 0 3px ${color})` }} />
    </svg>
  );
}

export function Kpi({
  label,
  value,
  sub,
  tone = "default",
  hint,
  size = "md",
  className,
  trend,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: Tone;
  hint?: string;
  size?: "lg" | "md" | "sm";
  className?: string;
  trend?: number[];
}) {
  return (
    <div className={cn("@container relative min-w-0 flex flex-col gap-1.5", className)}>
      <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#8ba4ae]">
        <span className="truncate">{label}</span>
        {hint && <Hint text={hint} />}
      </div>
      <div
        className={cn(
          size === "sm" ? "num font-semibold whitespace-nowrap leading-none" : "num-mono font-semibold whitespace-nowrap leading-none",
          size === "lg" && "text-[20px] @min-[11rem]:text-[24px] @min-[14rem]:text-[28px]",
          size === "md" && "text-[17px] @min-[10rem]:text-[20px]",
          size === "sm" && "text-[15px]",
          toneClass[tone]
        )}
      >
        {value}
      </div>
      {sub && <div className="text-[12px] text-[#6b8792] truncate">{sub}</div>}
      {trend && <Sparkline values={trend} color={toneColor[tone] || "#22d3ee"} className="absolute right-0 bottom-0 hidden @min-[15rem]:block" />}
    </div>
  );
}

/** Faixa de KPIs num único card, separados por linhas finas. */
export function KpiStrip({ children, cols = 4 }: { children: React.ReactNode; cols?: 2 | 3 | 4 | 5 }) {
  const grid = {
    2: "grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
  }[cols];
  return (
    <div className={cn("grid bg-[#0f2a33] gap-px border border-[#0f2a33] rounded-xl overflow-hidden", grid)}>
      {children}
    </div>
  );
}
export function KpiCell(props: React.ComponentProps<typeof Kpi>) {
  return (
    <div className="bg-[#070d14] p-4">
      <Kpi {...props} />
    </div>
  );
}

/* ── Controle segmentado (período etc.) ───────────────────── */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex h-9 items-center bg-[#070d14] border border-[#0f2a33] rounded-md p-0.5 overflow-x-auto scrollbar-none max-w-full">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-full px-2.5 rounded-[4px] text-[12.5px] font-medium whitespace-nowrap transition-colors",
            value === o.value ? "bg-[#22d3ee] text-[#020306] font-semibold" : "text-[#8ba4ae] hover:text-[#e8faff]"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Classe padrão para <select>. */
export const selectClass =
  "h-9 bg-[#070d14] border border-[#0f2a33] rounded-md px-2.5 text-[13px] text-[#f2f3f5] focus:outline-none focus:border-[#22d3ee] hover:border-[#17414c] transition-colors";

/* ── Barra horizontal com rótulo (distribuição) ───────────── */
export function BarRow({
  label,
  value,
  percent,
  color = "#22d3ee",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  percent: number;
  color?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-[13px] mb-1.5">
        <span className="text-[#c4c7cc] truncate">{label}</span>
        <span className="num text-[#f2f3f5] font-medium shrink-0">
          {value}
          <span className="text-[#6b8792] font-normal ml-2 inline-block w-10 text-right">{percent.toFixed(0)}%</span>
        </span>
      </div>
      <div className="h-1.5 bg-[#0f1b26] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: color }} />
      </div>
    </div>
  );
}

/* ── Estado vazio ─────────────────────────────────────────── */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6">
      {Icon && (
        <div className="w-10 h-10 rounded-lg border border-[#17414c] bg-[#0a121b] flex items-center justify-center mb-3 text-[#8ba4ae]">
          <Icon size={18} />
        </div>
      )}
      <p className="text-[14px] font-medium text-[#f2f3f5]">{title}</p>
      {description && <p className="text-[13px] text-[#8ba4ae] mt-1 max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Esqueleto de carregamento. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer", className)} />;
}
