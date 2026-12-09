"use client";

import { useEffect, useRef, useState } from "react";

export interface DailyPoint {
  date: string; // AAAA-MM-DD
  revenue: number;
  spend: number;
  orders: number;
}

const H = 220;
const PAD_L = 64;
const PAD_B = 24;

const brl = (v: number) =>
  `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const brlShort = (v: number) =>
  v >= 1000 ? `R$ ${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : `R$ ${Math.round(v)}`;
const dayLabel = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

/** Faturamento (área ciano) x gasto com anúncios (linha rosa) por dia. */
export default function DailyChart({ data }: { data: DailyPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(800);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [data.length >= 2]);

  if (data.length < 2) {
    return (
      <div className="h-[220px] flex items-center justify-center text-[13px] text-[#6b8792] text-center px-6">
        Escolha 7 dias ou mais para ver o faturamento e o gasto dia a dia.
      </div>
    );
  }

  const max = Math.max(...data.map((d) => Math.max(d.revenue, d.spend)), 1) * 1.1;
  const plotW = W - PAD_L;
  const plotH = H - PAD_B;
  const x = (i: number) => PAD_L + (i / (data.length - 1)) * plotW;
  const y = (v: number) => plotH - (v / max) * (plotH - 8);
  const rev = data.map((d, i) => `${x(i)},${y(d.revenue)}`).join(" ");
  const spd = data.map((d, i) => `${x(i)},${y(d.spend)}`).join(" ");
  const ticks = [0, 1, 2, 3].map((t) => (max / 3) * t);
  const step = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotW / 64))));
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="relative" ref={boxRef}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[220px]"
        role="img"
        aria-label="Faturamento e gasto com anúncios por dia"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          const i = Math.round(((px - PAD_L) / plotW) * (data.length - 1));
          setHover(Math.min(data.length - 1, Math.max(0, i)));
        }}
      >
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD_L} x2={W} y1={y(t)} y2={y(t)} stroke="#22d3ee" strokeOpacity="0.08" vectorEffect="non-scaling-stroke" />
            <text x={PAD_L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#6b8792">{brlShort(t)}</text>
          </g>
        ))}
        <polygon points={`${x(0)},${plotH} ${rev} ${x(data.length - 1)},${plotH}`} fill="url(#revFill)" />
        <polyline points={rev} fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ filter: "drop-shadow(0 0 5px #22d3ee)" }} />
        <polyline points={spd} fill="none" stroke="#f472b6" strokeWidth="2" strokeDasharray="5 5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {data.map((d, i) =>
          (i % step === 0 && data.length - 1 - i >= step * 0.6) || i === data.length - 1 ? (
            <text key={d.date} x={x(i)} y={H - 6} textAnchor={i === data.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="11" fill="#6b8792">{dayLabel(d.date)}</text>
          ) : null
        )}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={plotH} stroke="#e8faff" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
            <circle cx={x(hover)} cy={y(data[hover].revenue)} r="4" fill="#22d3ee" />
            <circle cx={x(hover)} cy={y(data[hover].spend)} r="3.5" fill="#f472b6" />
          </g>
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-2 bg-[#070d14] border border-[#17414c] rounded-md px-3 py-2 text-[12px] shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
          style={{ left: `clamp(8px, calc(${(x(hover!) / W) * 100}% - 80px), calc(100% - 180px))` }}
        >
          <div className="text-[#8ba4ae] mb-1">{dayLabel(h.date)} · {h.orders} vendas</div>
          <div className="flex justify-between gap-4"><span className="text-[#22d3ee]">Faturamento</span><span className="num text-[#e8faff]">{brl(h.revenue)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-[#f472b6]">Gasto</span><span className="num text-[#e8faff]">{brl(h.spend)}</span></div>
        </div>
      )}
    </div>
  );
}
