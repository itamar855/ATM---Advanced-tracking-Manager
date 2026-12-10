'use me';
'use strict';
'use client';

import React from 'react';
import { Award, CheckCircle2, MinusCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ATMAccuracyScoreProps {
  totalAnalyzed?: number;
  positiveCount?: number;
  neutralCount?: number;
  negativeCount?: number;
  averageRevenueLift?: number;
  compact?: boolean;
}

export function ATMAccuracyScore({
  totalAnalyzed = 52,
  positiveCount = 41,
  neutralCount = 7,
  negativeCount = 4,
  averageRevenueLift = 14,
  compact = false,
}: ATMAccuracyScoreProps) {
  const accuracyPercent = totalAnalyzed > 0 ? Math.round((positiveCount / totalAnalyzed) * 100) : 0;

  if (totalAnalyzed === 0) {
    return (
      <div className="bg-[#020306]/70 border border-[#23252a] rounded-xl p-4 text-xs text-slate-400">
        <p className="font-semibold text-white mb-1">Confiança Histórica ATM em formação</p>
        <p className="text-[11px] text-slate-400">
          A ATM precisa de mais decisões executadas e monitoradas após 7 dias para calcular o score de confiança histórico.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#020306]/90 border border-purple-500/30 rounded-xl p-4 space-y-3 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-semibold text-white block">Confiança Histórica ATM</span>
            <span className="text-[11.5px] text-slate-400">Baseado no impacto real medido após as decisões</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-2xl font-semibold num-mono text-[#a3e635] font-mono">{accuracyPercent}%</span>
          <span className="text-[11.5px] text-slate-400 block">taxa de sucesso</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#23252a] text-center">
        <div className="bg-[#070d14] p-2 rounded border border-[#23252a]">
          <span className="text-[11.5px] text-[#a3e635] font-semibold block flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Positivas
          </span>
          <span className="text-xs num font-semibold text-white">{positiveCount}</span>
        </div>

        <div className="bg-[#070d14] p-2 rounded border border-[#23252a]">
          <span className="text-[11.5px] text-amber-400 font-semibold block flex items-center justify-center gap-1">
            <MinusCircle className="w-3 h-3" /> Neutras
          </span>
          <span className="text-xs num font-semibold text-white">{neutralCount}</span>
        </div>

        <div className="bg-[#070d14] p-2 rounded border border-[#23252a]">
          <span className="text-[11.5px] text-rose-400 font-semibold block flex items-center justify-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Negativas
          </span>
          <span className="text-xs num font-semibold text-white">{negativeCount}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1">
        <span>Impacto médio de faturamento:</span>
        <strong className="text-[#d9f99d]">+{averageRevenueLift}% na receita</strong>
      </div>
    </div>
  );
}
