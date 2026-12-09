"use client";

import { useStore } from "@/contexts/StoreContext";
import { usePathname } from "next/navigation";
import { Store, Loader2 } from "lucide-react";
import Link from "next/link";

export default function StoreGuard({ children }: { children: React.ReactNode }) {
  const { stores, loading } = useStore();
  const pathname = usePathname();

  // Se estiver carregando as lojas iniciais, mostra loading no nível do painel
  if (loading && stores.length === 0) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-zinc-500">
          <Loader2 size={32} className="animate-spin text-[#22d3ee]" />
          <p className="text-sm font-medium">Carregando painel...</p>
        </div>
      </div>
    );
  }

  // Se não houver lojas e não estiver na página de criação, bloqueia a UI
  if (stores.length === 0 && pathname !== "/dashboard/settings/store") {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#070d14] border border-[#0f2a33] rounded-xl p-8 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-[#22d3ee]/10 text-[#22d3ee] rounded-xl flex items-center justify-center mb-6 border border-[#22d3ee]/20">
            <Store size={32} />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Crie sua Primeira Loja</h2>
          <p className="text-sm text-zinc-400 mb-8 leading-relaxed">
            Para começar a rastrear suas campanhas e visualizar o dashboard, você precisa conectar sua loja na plataforma.
          </p>
          <Link
            href="/dashboard/settings/store"
            className="w-full bg-[#22d3ee] hover:bg-[#22d3ee] text-[#020306] font-semibold py-3 px-4 rounded-xl transition-colors text-sm"
          >
            Conectar Loja Agora
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
