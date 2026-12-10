"use client";

import Link from "next/link";
import { Zap, Mail, Lock, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert("Erro ao fazer login: " + error.message);
      } else {
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      alert("Erro na conexão: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020306] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#22d3ee]/[0.05] blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-[#a3e635]/[0.03] blur-[100px] rounded-full pointer-events-none" />

      <div className="w-full max-w-[360px] relative">
        {/* Logo */}
        <div className="text-center mb-9">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-7">
            <div className="w-10 h-10 rounded-xl bg-[#22d3ee] flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
          </Link>
          <h1 className="text-[20px] font-semibold text-[#f2f3f5] tracking-tight leading-tight">
            Bem-vindo de volta
          </h1>
          <p className="text-[13.5px] text-[#8ba4ae]">
            Entre para acessar seu dashboard
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#070d14] border border-[#0f2a33] rounded-xl p-6 space-y-4 shadow-[0_24px_64px_rgba(0,0,0,0.5)]"
        >
          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-[#6b8792]">
              E-mail
            </label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b8792]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-[#0f2a33] rounded-xl text-[13.5px] text-[#e6e7ea] placeholder:text-[#6b8792] focus:outline-none focus:border-[#22d3ee]/40 focus:bg-white/[0.06] transition-all"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-semibold text-[#6b8792]">
                Senha
              </label>
              <Link
                href="/forgot-password"
                className="text-[11.5px] text-[#22d3ee]/70 hover:text-[#22d3ee] transition-colors"
              >
                Esqueceu?
              </Link>
            </div>
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b8792]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-[#0f2a33] rounded-xl text-[13.5px] text-[#e6e7ea] placeholder:text-[#6b8792] focus:outline-none focus:border-[#22d3ee]/40 focus:bg-white/[0.06] transition-all"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-[14px] font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                Entrar
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Register link */}
        <p className="text-center text-[13px] text-[#6b8792] mt-6">
          Não tem conta?{" "}
          <Link
            href="/register"
            className="text-[#22d3ee] hover:text-[#52a8ff] font-semibold transition-colors"
          >
            Criar conta grátis
          </Link>
        </p>
      </div>
    </div>
  );
}
