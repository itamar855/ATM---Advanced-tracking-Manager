"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  ShoppingCart,
  Activity,
  HeartPulse,
  AlertTriangle,
  Store,
  Plug,
  DollarSign,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Zap,
  LogOut,
  FolderTree,
  Bell,
  Plus,
  Repeat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useStore } from "@/contexts/StoreContext";
import { projectInfo, type ProjectTypeInfo } from "@/lib/projects/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  color?: string;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

/** Menu conforme o tipo do projeto ativo (loja, infoproduto ou web app). */
function buildNavigation(info: ProjectTypeInfo): NavSection[] {
  const principal: NavItem[] = [
    { label: "Resumo", href: "/dashboard", icon: LayoutDashboard },
    { label: "Campanhas", href: "/dashboard/campaigns", icon: BarChart3 },
    { label: "Eventos CAPI", href: "/dashboard/events", icon: Activity },
    { label: info.salesLabel, href: "/dashboard/orders", icon: ShoppingCart },
  ];
  if (info.showSubscriptions) principal.push({ label: "Assinaturas", href: "/dashboard/subscriptions", icon: Repeat });
  return [{ section: "Principal", items: principal }, ...FIXED_SECTIONS];
}

const FIXED_SECTIONS: NavSection[] = [
  {
    section: "Saúde",
    items: [
      { label: "Health Score", href: "/dashboard/health", icon: HeartPulse },
      { label: "Diagnósticos", href: "/dashboard/diagnostics", icon: AlertTriangle },
    ],
  },
  {
    section: "Configurações",
    items: [
      { label: "Projeto", href: "/dashboard/settings/store", icon: Store },
      { label: "Integrações", href: "/dashboard/settings/integrations", icon: Plug },
      { label: "Notificações", href: "/dashboard/settings/notifications", icon: Bell },
      { label: "Custos & Taxas", href: "/dashboard/settings/costs", icon: DollarSign },
      { label: "Plano do ATM", href: "/dashboard/settings/billing", icon: CreditCard },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { stores, activeStore, setActiveStore } = useStore();
  const [storeMenuOpen, setStoreMenuOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const navigation = buildNavigation(projectInfo(activeStore));

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    const handleClose = () => setMobileOpen(false);
    window.addEventListener("atm:toggle-sidebar", handleToggle);
    window.addEventListener("atm:close-sidebar", handleClose);
    return () => {
      window.removeEventListener("atm:toggle-sidebar", handleToggle);
      window.removeEventListener("atm:close-sidebar", handleClose);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Nome de quem está logado (nome do cadastro, ou o começo do e-mail).
  useEffect(() => {
    let cancelled = false;
    import("@/lib/supabase/client")
      .then(({ createClient }) => createClient().auth.getUser())
      .then(({ data }) => {
        const u = data.user;
        if (cancelled || !u) return;
        const meta = (u.user_metadata || {}) as { name?: string; full_name?: string };
        setUserName(meta.name || meta.full_name || (u.email || "").split("@")[0]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const initials =
    userName
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "··";

  const handleLogout = async () => {
    try {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen flex flex-col z-50 transition-all duration-300 select-none",
          "border-r border-[#0f2a33] bg-[#020306]",
          collapsed ? "md:w-[64px]" : "md:w-[232px]",
          mobileOpen
            ? "translate-x-0 w-[232px]"
            : "-translate-x-full md:translate-x-0 w-[232px]"
        )}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        {/* ── Logo ── */}
        <div className="flex items-center justify-between h-14 px-4">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="w-7 h-7 rounded-md border border-[#22d3ee] shadow-[0_0_12px_rgba(34,211,238,0.55)] flex items-center justify-center">
              <Zap size={14} className="text-[#22d3ee]" />
            </div>
            {(!collapsed || mobileOpen) && (
              <div className="flex flex-col gap-0">
                <span className="text-[14px] font-semibold tracking-tight text-white leading-none">
                  ATM
                </span>
                <span className="text-[11px] text-[#6b8792] leading-none mt-1">
                  Tracking Manager
                </span>
              </div>
            )}
          </Link>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Fechar menu"
              className="p-2 rounded-md text-[#6b8792] hover:text-white hover:bg-white/[0.06] md:hidden transition-colors"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              className="p-1.5 rounded-md text-[#6b8792] hover:text-white hover:bg-white/[0.06] transition-colors hidden md:flex"
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>

        {/* ── Store Switcher ── */}
        {!collapsed && (
          <div className="px-3 pt-3 pb-1 relative">
            <button
              onClick={() => setStoreMenuOpen(!storeMenuOpen)}
              className="w-full h-9 bg-[#070d14] border border-[#0f2a33] rounded-md px-2.5 flex items-center justify-between cursor-pointer hover:border-[#17414c] transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <FolderTree size={13} className="text-[#22d3ee] shrink-0" />
                <span className="font-medium truncate text-[13px] text-[#f2f3f5]">
                  {activeStore
                    ? activeStore.name || activeStore.shop_domain || "Meu projeto"
                    : "Projetos"}
                </span>
              </div>
              <ChevronDown
                size={11}
                className={cn(
                  "text-[#6b8792] shrink-0 transition-transform",
                  storeMenuOpen && "rotate-180"
                )}
              />
            </button>

            {storeMenuOpen && (
              <div className="absolute left-3 right-3 top-full mt-1 bg-[#070d14] border border-[#0f2a33] rounded-lg shadow-[0_16px_48px_rgba(0,0,0,0.6)] z-50 py-1.5 overflow-hidden">
                <div className="px-3 pb-1.5 pt-1 border-b border-[#0f2a33]">
                  <p className="text-[11px] font-medium text-[#6b8792]">
                    Projetos
                  </p>
                </div>
                <div className="max-h-48 overflow-y-auto pt-1">
                  {stores.map((store) => (
                    <button
                      key={store.id}
                      onClick={() => {
                        setActiveStore(store);
                        setStoreMenuOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-white/[0.04] mx-1 rounded-lg",
                        activeStore?.id === store.id
                          ? "bg-[#22d3ee]/10"
                          : ""
                      )}
                      style={{ width: "calc(100% - 8px)" }}
                    >
                      <div
                        className={cn(
                          "w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-semibold shrink-0 text-white",
                          activeStore?.id === store.id
                            ? "bg-[#22d3ee]"
                            : "bg-white/[0.08]"
                        )}
                      >
                        {store.name?.substring(0, 2).toUpperCase() || "ST"}
                      </div>
                      <span className="flex flex-col min-w-0">
                        <span
                          className={cn(
                            "text-[13px] truncate font-medium",
                            activeStore?.id === store.id
                              ? "text-white"
                              : "text-[#aac2ca]"
                          )}
                        >
                          {store.name || store.shop_domain}
                        </span>
                        <span className="text-[11px] text-[#6b8792] truncate">{projectInfo(store).short}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="border-t border-[#0f2a33] mt-1 p-1">
                  <Link
                    href="/dashboard/settings/store?new=true"
                    onClick={() => setStoreMenuOpen(false)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-[13px] text-[#aac2ca] hover:text-white hover:bg-[#22d3ee]/[0.08] rounded-lg transition-colors"
                  >
                    <Plus size={12} className="shrink-0" />
                    <span className="font-medium">Novo projeto</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Navigation ── */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4 scrollbar-none">
          {navigation.map((group) => (
            <div key={group.section}>
              {!collapsed && (
                <p className="px-2.5 mb-1 text-[11px] font-medium text-[#6b8792]">
                  {group.section}
                </p>
              )}
              <nav className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 h-8 rounded-md text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-[#22d3ee]/[0.08] text-[#22d3ee] ring-1 ring-inset ring-[#22d3ee]/35"
                          : "text-[#aac2ca] hover:text-white hover:bg-[#0b141e]"
                      )}
                    >
                      <Icon
                        size={15}
                        className={cn(
                          "shrink-0 transition-colors",
                          isActive ? "text-[#22d3ee]" : "text-[#6b8792]"
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* ── User / Logout ── */}
        <div className="p-3 border-t border-[#0f2a33]">
          <div className="flex items-center justify-between gap-2 px-1.5 py-1">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#0f1b26] border border-[#17414c] flex items-center justify-center font-semibold text-[#f2f3f5] text-[11px] shrink-0">
                {initials}
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="text-[13px] font-medium text-[#f2f3f5] truncate">
                    {userName || "Minha conta"}
                  </span>
                  <span className="text-[11px] text-[#6b8792] flex items-center gap-1.5 leading-none mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635]" />
                    PRO Ativo
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-md text-[#6b8792] hover:text-white hover:bg-[#0f1b26] transition-colors shrink-0"
              title="Sair"
              aria-label="Sair"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
