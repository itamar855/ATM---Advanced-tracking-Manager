"use client";

import { useState, useEffect } from "react";
import { Activity, ShieldCheck, Database, Loader2, Users, ShoppingCart, RefreshCw, Zap } from "lucide-react";
import { EventTimeline, EventItem } from "@/components/dashboard/EventTimeline";
import { useStore } from "@/contexts/StoreContext";

export default function EventsPage() {
  const { activeStore } = useStore();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [liveStats, setLiveStats] = useState({ onlineNow: 1, inCartNow: 0 });
  const [emqScore, setEmqScore] = useState(95);
  const [capiDeliveryRate, setCapiDeliveryRate] = useState(100);
  const [flushingQueue, setFlushingQueue] = useState(false);
  const [queueMsg, setQueueMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function loadEvents(silent = false) {
      if (!activeStore) return;
      if (!silent && events.length === 0) setLoading(true);
      try {
        const ts = Date.now();
        const [eventsRes, liveRes] = await Promise.all([
          fetch(`/api/v1/events/list?t=${ts}&store_id=${activeStore.id}`, { cache: "no-store" }),
          fetch(`/api/v1/live?t=${ts}&store_id=${activeStore.id}`, { cache: "no-store" }),
        ]);

        if (eventsRes.ok) {
          const data = await eventsRes.json();
          if (data.ok && Array.isArray(data.events) && active) {
            setEvents(data.events);
            if (data.avgEmq) setEmqScore(data.avgEmq);
            if (data.deliveryRate !== undefined) setCapiDeliveryRate(data.deliveryRate);
          }
        }

        if (liveRes.ok) {
          const lData = await liveRes.json();
          if (lData.ok && active) {
            setLiveStats({
              onlineNow: lData.onlineNow || 1,
              inCartNow: lData.inCartNow || 0,
            });
          }
        }
      } catch (error) {
        console.error("[Events Page] Erro ao carregar eventos:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvents();

    const interval = setInterval(() => {
      loadEvents(true);
    }, 4000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStore]);

  const handleFlushQueue = async () => {
    setFlushingQueue(true);
    setQueueMsg("");
    try {
      const res = await fetch("/api/v1/events/queue", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        setQueueMsg(data.message || "Fila reprocessada com sucesso!");
        setTimeout(() => setQueueMsg(""), 5000);
        // Recarrega os eventos imediatamente
        try {
          const evRes = await fetch(`/api/v1/events/list?store_id=${activeStore?.id}`, { cache: "no-store" });
          const evData = await evRes.json();
          if (evData.ok && Array.isArray(evData.events)) {
            setEvents(evData.events);
          }
        } catch {}
      } else {
        setQueueMsg(data.error || "Erro ao processar fila");
      }
    } catch (e: any) {
      setQueueMsg(e.message || "Erro de conexão ao processar fila");
    } finally {
      setFlushingQueue(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 size={36} className="animate-spin text-[#22d3ee]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in max-w-7xl mx-auto pb-12 font-sans select-none">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-[20px] font-semibold text-[#f2f3f5] tracking-tight leading-tight">
              Event Explorer & Live Traffic
            </h1>
            <span className="text-[11.5px] px-2 py-0.5 rounded-full bg-[#22d3ee]/15 text-[#22d3ee] font-semibold border border-[#22d3ee]/20 font-mono">
              META CAPI v23.0
            </span>
          </div>
          <p className="text-[13px] text-[#8ba4ae] mt-1">
            Rastreabilidade e monitoramento em tempo real de clientes e conversões despachadas para o ecossistema Meta
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleFlushQueue}
            disabled={flushingQueue}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] border border-[#0f2a33] text-[#e6e7ea] transition-all flex items-center gap-2 disabled:opacity-50"
            title="Reprocessar eventos pendentes ou falhos na fila de envio da Meta"
          >
            <RefreshCw size={12} className={flushingQueue ? "animate-spin text-[#22d3ee]" : "text-[#8ba4ae]"} />
            <span>{flushingQueue ? "Processando Fila..." : "Reprocessar Fila"}</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#a3e635]/10 border border-[#a3e635]/20 text-[#a3e635] text-[11px] font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#a3e635] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#a3e635]"></span>
            </span>
            Live Stream Ativo (4s)
          </div>
        </div>
      </div>

      {queueMsg && (
        <div className="p-3.5 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/20 text-[#22d3ee] text-xs flex items-center gap-2 animate-fade-in font-medium">
          <Activity size={14} className="shrink-0" />
          <span>{queueMsg}</span>
        </div>
      )}

      {/* ── Live Stats Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-[#0f2a33] bg-[#070d14] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[#8ba4ae] block">
              Clientes Online Agora
            </span>
            <span className="text-2xl font-semibold num-mono glow-cyan tracking-tight">
              {liveStats.onlineNow}
            </span>
            <span className="text-[11px] text-[#a3e635] font-medium block">
              ✓ Navegando na loja ao vivo
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae]">
            <Users size={19} />
          </div>
        </div>

        <div className="rounded-xl border border-[#0f2a33] bg-[#070d14] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[#8ba4ae] block">
              Clientes no Checkout
            </span>
            <span className="text-2xl font-semibold num-mono glow-pink tracking-tight">
              {liveStats.inCartNow}
            </span>
            <span className="text-[11px] text-[#22d3ee] font-medium block">
              ✓ AddToCart / Checkout
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae]">
            <ShoppingCart size={19} />
          </div>
        </div>

        <div className="rounded-xl border border-[#0f2a33] bg-[#070d14] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[#8ba4ae] block">
              Saúde da Fila CAPI
            </span>
            <span className="text-2xl font-semibold num-mono glow-yellow tracking-tight">
              {capiDeliveryRate}%
            </span>
            <span className="text-[11px] text-[#8ba4ae] font-medium block">
              ✓ Entrega em tempo real
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-[#0f2a33] flex items-center justify-center text-[#aac2ca]">
            <Database size={19} />
          </div>
        </div>

        <div className="rounded-xl border border-[#0f2a33] bg-[#070d14] p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[#8ba4ae] block">
              Qualidade do Rastreamento
            </span>
            <span className="text-2xl font-semibold num-mono glow-lime tracking-tight">
              {emqScore} <span className="text-xs text-[#6b8792] font-normal">/ 100</span>
            </span>
            <span className="text-[11px] text-[#a3e635] font-medium block">
              ✓ 100% com SHA-256 + PII
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae]">
            <ShieldCheck size={19} />
          </div>
        </div>
      </div>

      {/* ── Feed de Eventos com Deep Inspector ── */}
      <EventTimeline events={events} />
    </div>
  );
}
