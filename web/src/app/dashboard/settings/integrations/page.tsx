"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plug,
  Zap,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Loader2,
  Code2,
  Sparkles,
  RefreshCw,
  Plus,
  Layers,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Trash2,
  Radio,
  Sliders,
  Flame,
  Globe,
  MessageSquare,
  FlaskConical,
  CreditCard,
  ShoppingBag,
  ArrowRight,
  Search,
  Eye,
  EyeOff,
  Building2,
  Save
} from "lucide-react";

import { useStore } from "@/contexts/StoreContext";
import { projectInfo } from "@/lib/projects/types";
import UtmBuilderPage from "../../utms/page";

interface AdAccount {
  id: string;
  accountId: string;
  name: string;
  status: string;
  currency: string;
  amountSpent: number;
  businessName?: string | null;
}

interface BusinessManagerItem {
  id: string;
  name: string;
  accounts: AdAccount[];
}

interface ProfileItem {
  id: string;
  name: string;
  accountsCount: number;
  businesses?: BusinessManagerItem[];
  accounts: AdAccount[];
  isExpanded?: boolean;
}

type TabKey = "anuncios" | "webhooks" | "utms" | "pixel" | "whatsapp" | "testes";

function IntegrationsContent() {
  const searchParams = useSearchParams();
  const { activeStore } = useStore();

  const [activeTab, setActiveTab] = useState<TabKey>("anuncios");
  const [loading, setLoading] = useState(false);
  const [fetchingAccounts, setFetchingAccounts] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [copiedZedy, setCopiedZedy] = useState(false);
  const [copiedShopify, setCopiedShopify] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [metaConnected, setMetaConnected] = useState(false);
  const [hasSavedTokenInDb, setHasSavedTokenInDb] = useState(false);

  // Telegram states
  const [telegramBotToken, setTelegramBotToken] = useState("");
  const [telegramChatId, setTelegramChatId] = useState("");
  const [telegramNotifyApproved, setTelegramNotifyApproved] = useState(true);
  const [telegramNotifyPending, setTelegramNotifyPending] = useState(true);
  const [savingTelegram, setSavingTelegram] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);

  // Meta Accordion states
  const [metaExpanded, setMetaExpanded] = useState(true);
  const [accountsExpanded, setAccountsExpanded] = useState(true);
  const [expandedProfiles, setExpandedProfiles] = useState<Record<string, boolean>>({
    "prof-1": true,
    "prof-2": false,
  });

  // Estados de seleção individual e minimização de BMs
  const [selectedBms, setSelectedBms] = useState<string[]>([]);
  const [expandedBms, setExpandedBms] = useState<Record<string, boolean>>({});
  const [bmSearchTerm, setBmSearchTerm] = useState("");

  // Campos do Perfil Meta
  const [profileName, setProfileName] = useState("Oferta BR - Meta Master");
  const [pixelId, setPixelId] = useState("1104875232197441");
  const [accessToken, setAccessToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [testEventCode, setTestEventCode] = useState("");

  // Perfis Conectados Reais (Inicializa vazio)
  const [profiles, setProfiles] = useState<ProfileItem[]>([]);
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);

  // Modal de Adicionar Perfil
  const [isAddProfileModalOpen, setIsAddProfileModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"oauth" | "token">("oauth");
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileToken, setNewProfileToken] = useState("");
  const [addingProfileLoading, setAddingProfileLoading] = useState(false);
  const [addProfileError, setAddProfileError] = useState("");

  // Diagnóstico Meta em Tempo Real
  const [isDiagnosisModalOpen, setIsDiagnosisModalOpen] = useState(false);
  const [diagnosisData, setDiagnosisData] = useState<any>(null);
  const [runningDiagnosis, setRunningDiagnosis] = useState(false);

  const handleRunDiagnosis = async (customToken?: string) => {
    setRunningDiagnosis(true);
    setIsDiagnosisModalOpen(true);
    try {
      const currentStoreId = activeStore?.id || storeId || "";
      const url = `/api/v1/meta/debug?store_id=${encodeURIComponent(currentStoreId)}${customToken ? `&token=${encodeURIComponent(customToken)}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      setDiagnosisData(data);
    } catch (err: any) {
      setDiagnosisData({ error: err.message });
    } finally {
      setRunningDiagnosis(false);
    }
  };

  const handleOpenMetaOAuth = () => {
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    const currentStoreId = activeStore?.id || storeId || (typeof window !== "undefined" ? localStorage.getItem("atm_active_store_id") : null) || "dckb5g-7d";
    window.open(
      `/api/auth/facebook?store_id=${encodeURIComponent(currentStoreId)}`,
      "facebook_oauth",
      `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,status=yes`
    );
  };

  const handleAddProfileViaToken = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = newProfileToken.trim();
    if (!token) return;
    setAddingProfileLoading(true);
    setAddProfileError("");
    try {
      const targetStoreId = activeStore?.id || storeId || (typeof window !== "undefined" ? localStorage.getItem("atm_active_store_id") : null) || "dckb5g-7d";
      const res = await fetch("/api/v1/meta/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: targetStoreId,
          platform: "meta",
          access_token: token,
          profile_name: newProfileName ? newProfileName.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAddProfileError(data.error || "Token rejeitado ou sem permissões necessárias.");
        return;
      }
      setIsAddProfileModalOpen(false);
      setNewProfileName("");
      setNewProfileToken("");
      setSaveSuccessMsg(`Perfil "${data.profile_name || 'Meta Ads'}" conectado e sincronizado com sucesso!`);
      await loadMetaCredentials(true);
      setTimeout(() => setSaveSuccessMsg(""), 5000);
    } catch (err: any) {
      setAddProfileError("Erro na conexão: " + err.message);
    } finally {
      setAddingProfileLoading(false);
    }
  };

  // Zedy Integration
  const [zedyToken, setZedyToken] = useState("");
  const [shopifyToken, setShopifyToken] = useState("");
  const [shopifyClientId, setShopifyClientId] = useState("");
  const [shopifyClientSecret, setShopifyClientSecret] = useState("");
  const [shopifyShopDomain, setShopifyShopDomain] = useState("");
  const [shopifyConnected, setShopifyConnected] = useState(false);
  const [shopifyConnectedAt, setShopifyConnectedAt] = useState<string | null>(null);
  const [copiedShopifyAuthLink, setCopiedShopifyAuthLink] = useState(false);
  const [generatingOAuthLink, setGeneratingOAuthLink] = useState(false);
  const [savingShopifyCreds, setSavingShopifyCreds] = useState(false);
  const [showAdvancedShopify, setShowAdvancedShopify] = useState(false);
  const [showManualShopifyToken, setShowManualShopifyToken] = useState(false);
  const [zedyConnected, setZedyConnected] = useState(true);
  const [savingZedy, setSavingZedy] = useState(false);
  const [syncingZedy, setSyncingZedy] = useState(false);
  const [syncingShopify, setSyncingShopify] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const [showShopifyHelp, setShowShopifyHelp] = useState(false);
  const [webhookToken, setWebhookToken] = useState("");
  const [shopifyWebhookSecret, setShopifyWebhookSecret] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyWithKey = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 2000);
  };

  const storeId = activeStore?.id || "";
  const host =
    typeof window !== "undefined" && window.location.origin && !window.location.origin.includes("localhost")
      ? window.location.origin.replace(/\/$/, "")
      : "https://atmtracking.vercel.app";

  // As URLs de Zedy/Vega levam o token secreto da loja; sem ele o webhook é recusado (401).
  const webhookTokenQuery = webhookToken ? `?token=${webhookToken}` : "";
  const vegaWebhookUrl = webhookToken ? `${host}/api/v1/webhook/vega/${storeId}${webhookTokenQuery}` : "Carregando URL segura…";
  const zedyWebhookUrl = webhookToken ? `${host}/api/v1/webhook/zedy/${storeId}${webhookTokenQuery}` : "Carregando URL segura…";
  const shopifyWebhookUrl = `${host}/api/v1/webhook/${storeId}`;

  // Página própria (infoproduto / web app) e API universal de conversões
  const conversionsApiUrl = `${host}/api/v1/conversions/${storeId}`;
  const conversionsAuthHeader = webhookToken ? `Authorization: Bearer ${webhookToken}` : "Carregando token…";
  const ownPageSnippet = `<!-- ATM Pixel — cole antes de </head> em todas as páginas (vendas, checkout, obrigado) -->
<script>
  window.atmq = window.atmq || []; function atm(){ atmq.push(arguments); }
  window.__ATM_CTX__ = { offer: { id: "meu-produto", name: "Nome do produto", value: 97.00 } };
</script>
<script src="${host}/api/v1/pixel/site/script.js?store=${storeId}" async></script>`;
  const ownPageUsage = `// Cadastro ou formulário de checkout próprio
atm("identify", { email: "...", phone: "...", name: "..." });
atm("track", "Lead");                       // ou "CompleteRegistration", "StartTrial"

// Ao gerar o PIX / criar a assinatura, mande isto ao SEU backend
// e repasse em "tracking" na API de conversões:
const tracking = ATM.getAttribution();      // { track_id, fbp, fbc, utm_..., user_agent }

// Página de obrigado (opcional: o servidor já manda a compra)
atm("track", "Purchase", { order_id: "txn_123", value: 97 });

// Sem código, em qualquer botão ou link:
// <a href="/checkout" data-atm-event="InitiateCheckout" data-atm-value="97">Comprar</a>`;

  const installSnippet = `<!-- ATM Pixel v4.4 — Cole antes de </head> no theme.liquid -->
<script>
  window.__ATM_CTX__ = {
    shop: { domain: {{ shop.permanent_domain | json }}, currency: {{ shop.currency | json }} },
    template: {{ template.name | default: template | json }},
    customer: {% if customer %}{ email: {{ customer.email | json }}, phone: {{ customer.phone | default: '' | json }}, firstName: {{ customer.first_name | json }}, lastName: {{ customer.last_name | json }}, externalId: {{ customer.id | json }} }{% else %}null{% endif %},
    product: {% if product %}{ id: {{ product.id | json }}, variantId: {{ product.selected_or_first_available_variant.id | default: product.variants.first.id | json }}, title: {{ product.title | json }}, price: {{ product.selected_or_first_available_variant.price | default: product.price | divided_by: 100.0 }} }{% else %}null{% endif %},
    cart: {% if cart %}{ total_price: {{ cart.total_price | default: 0 }}, item_count: {{ cart.item_count | default: 0 }}, items: [ {% for item in cart.items %}{ id: {{ item.product_id | json }}, variant_id: {{ item.variant_id | json }}, price: {{ item.price | default: 0 }}, quantity: {{ item.quantity | default: 0 }} }{% unless forloop.last %},{% endunless %}{% endfor %} ] }{% else %}null{% endif %}
  };
</script>
<script src="${host}/api/v1/pixel/{{ shop.permanent_domain }}/script.js" defer></script>`;

  const handleSaveZedyToken = async () => {
    if (!zedyToken || !zedyToken.trim()) {
      alert("Informe o Token da Zedy.");
      return;
    }
    setSavingZedy(true);
    setSaveSuccessMsg("");
    try {
      const res = await fetch("/api/v1/zedy/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: zedyToken.trim(), store_id: storeId })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSaveSuccessMsg("✓ Token da Zedy salvo com sucesso!");
      } else {
        alert("Erro ao salvar token: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro ao salvar: " + e.message);
    } finally {
      setSavingZedy(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleSyncZedy = async () => {
    if (!zedyToken) {
      alert("Token da Zedy não configurado.");
      return;
    }
    // Salva o token automaticamente antes
    await handleSaveZedyToken();

    setSyncingZedy(true);
    setSaveSuccessMsg("");
    try {
      const res = await fetch("/api/v1/sync/zedy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: zedyToken.trim(), store_id: storeId })
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setSaveSuccessMsg(`Sincronização concluída com sucesso! ${data.synced_count || 0} vendas sincronizadas.`);
      } else {
        alert("Aviso de Sincronização Zedy:\n\n" + (data.error || "A Zedy sincroniza vendas automaticamente em tempo real via Webhook."));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSyncingZedy(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleResetAndSyncZedy = async () => {
    if (!zedyToken) {
      alert("Token da Zedy não configurado.");
      return;
    }
    if (!window.confirm("Isso apagará todas as vendas Zedy registradas HOJE e fará uma importação limpa direto da plataforma. Tem certeza?")) {
      return;
    }
    setSyncingZedy(true);
    setSaveSuccessMsg("");
    try {
      const res = await fetch("/api/v1/sync/zedy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: zedyToken, reset_today: true, store_id: storeId })
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setSaveSuccessMsg(`Reset concluído! ${data.synced_count || 0} vendas sincronizadas limpas hoje.`);
      } else {
        alert("Erro no reset: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSyncingZedy(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleSaveShopifyCredentials = async () => {
    setSavingShopifyCreds(true);
    setSaveSuccessMsg("");
    try {
      const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
      const res = await fetch("/api/v1/settings/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: targetStoreId,
          shopify_client_id: shopifyClientId.trim(),
          shopify_client_secret: shopifyClientSecret.trim(),
          shopify_shop_domain: shopifyShopDomain.trim(),
          shopify_webhook_secret: shopifyWebhookSecret.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setSaveSuccessMsg("Credenciais da Shopify salvas com sucesso!");
      } else {
        alert("Erro ao salvar: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSavingShopifyCreds(false);
      setTimeout(() => setSaveSuccessMsg(""), 5000);
    }
  };

  // Salva só a chave de assinatura dos webhooks (a loja já está conectada e não mexemos no resto)
  const handleSaveShopifyWebhookSecret = async () => {
    const secret = shopifyWebhookSecret.trim();
    if (!secret || secret.includes("••••")) {
      alert("Cole a chave de assinatura mostrada no admin da Shopify.");
      return;
    }
    setSavingShopifyCreds(true);
    setSaveSuccessMsg("");
    try {
      const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
      const res = await fetch("/api/v1/settings/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: targetStoreId, shopify_webhook_secret: secret }),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setShopifyWebhookSecret("••••••••••••••••");
        setSaveSuccessMsg("Chave de assinatura dos webhooks salva!");
      } else {
        alert("Erro ao salvar: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSavingShopifyCreds(false);
      setTimeout(() => setSaveSuccessMsg(""), 5000);
    }
  };

  const normalizeShopDomain = (input: string) => {
    let d = input.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
    if (d && !d.includes(".myshopify.com") && !d.includes(".")) {
      d = `${d}.myshopify.com`;
    }
    return d || "dckb5g-7d.myshopify.com";
  };

  const handleCopyShopifyOAuthLink = async () => {
    setGeneratingOAuthLink(true);
    try {
      const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
      const domainToUse = normalizeShopDomain(shopifyShopDomain);
      const clientToUse = shopifyClientId.trim() || "58504954bae6d390c53081c82eaf76b1";

      const res = await fetch(
        `/api/auth/shopify?shop=${encodeURIComponent(domainToUse)}&store_id=${encodeURIComponent(targetStoreId)}&client_id=${encodeURIComponent(clientToUse)}&mode=json`
      );
      const data = await res.json();
      if (data.ok && data.authorizeUrl) {
        await navigator.clipboard.writeText(data.authorizeUrl);
        setCopiedShopifyAuthLink(true);
        setSaveSuccessMsg("✓ Link oficial copiado! Cole na aba onde sua Shopify está aberta para aprovar.");
        setTimeout(() => setCopiedShopifyAuthLink(false), 8000);
      } else {
        alert("Erro ao gerar link: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro ao gerar link de autorização: " + e.message);
    } finally {
      setGeneratingOAuthLink(false);
    }
  };

  const handleConnectShopifyOAuth = async () => {
    const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
    const domainToUse = normalizeShopDomain(shopifyShopDomain);
    const clientToUse = shopifyClientId.trim() || "58504954bae6d390c53081c82eaf76b1";

    const authUrl = `/api/auth/shopify?shop=${encodeURIComponent(domainToUse)}&store_id=${encodeURIComponent(targetStoreId)}&client_id=${encodeURIComponent(clientToUse)}`;
    window.location.href = authUrl;
  };

  const handleDisconnectShopify = async () => {
    if (!window.confirm("Deseja realmente desconectar esta loja Shopify do ATM?")) return;
    try {
      const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
      const res = await fetch("/api/v1/settings/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: targetStoreId, action: "disconnect_shopify" })
      });
      const data = await res.json();
      if (res.ok) {
        setShopifyConnected(false);
        setShopifyToken("");
        setSaveSuccessMsg("Loja Shopify desconectada com sucesso.");
        setTimeout(() => setSaveSuccessMsg(""), 5000);
      } else {
        alert("Erro ao desconectar: " + data.error);
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    }
  };

  const handleSyncShopify = async (resetToday = false) => {
    setSyncingShopify(true);
    setSaveSuccessMsg("");
    try {
      const targetStoreId = activeStore?.id || storeId || "dckb5g-7d";
      const res = await fetch("/api/v1/sync/shopify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: targetStoreId, reset_today: resetToday }),
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setSaveSuccessMsg(`Sincronização concluída! ${data.synced_count || 0} pedidos pagos reais importados.`);
      } else {
        alert("Erro na sincronização Shopify: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSyncingShopify(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleSaveShopifyToken = async () => {
    if (!shopifyToken) {
      alert("Token da Shopify não configurado.");
      return;
    }
    setSyncingShopify(true);
    setSaveSuccessMsg("");
    try {
      const res = await fetch("/api/v1/settings/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: storeId, shopify_api_key: shopifyToken })
      });
      const data = await res.json();
      if (res.ok && data.ok !== false) {
        setSaveSuccessMsg("Token do Shopify salvo com sucesso!");
        setShopifyConnected(true);
      } else {
        alert("Erro ao salvar: " + (data.error || "Desconhecido"));
      }
    } catch (e: any) {
      alert("Erro na requisição: " + e.message);
    } finally {
      setSyncingShopify(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleSaveTelegram = async () => {
    setSavingTelegram(true);
    try {
      const res = await fetch("/api/v1/settings/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          store_id: storeId, 
          botToken: telegramBotToken,
          chatId: telegramChatId,
          notifyApproved: telegramNotifyApproved,
          notifyPending: telegramNotifyPending
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSaveSuccessMsg("Configurações do Telegram salvas com sucesso!");
      } else {
        alert("Erro: " + data.error);
      }
    } catch (e: any) {
      alert("Erro: " + e.message);
    } finally {
      setSavingTelegram(false);
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTelegram(true);
    try {
      const res = await fetch("/api/v1/settings/telegram/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store_id: storeId })
      });
      const data = await res.json();
      if (res.ok) {
        alert("Push de teste enviado! Verifique seu Telegram.");
      } else {
        alert("Erro no teste: " + data.error);
      }
    } catch (e: any) {
      alert("Erro: " + e.message);
    } finally {
      setTestingTelegram(false);
    }
  };

  const loadMetaCredentials = async (forceRefresh = false) => {
    try {
      const targetStoreId = activeStore?.id || storeId || (typeof window !== "undefined" ? localStorage.getItem("atm_active_store_id") : null) || "dckb5g-7d";
      const refreshParam = forceRefresh ? "&refresh=true" : "";
      const accRes = await fetch(`/api/v1/meta/accounts?store_id=${targetStoreId}${refreshParam}`);
      if (accRes.ok) {
        const accData = await accRes.json();
        if (accData.ok) {
          setMetaConnected(accData.connected);
          setHasSavedTokenInDb(accData.isFromDatabase);
          if (accData.pixelId) setPixelId(accData.pixelId);

          const savedAccountIds: string[] = Array.isArray(accData.selectedAccountIds)
            ? accData.selectedAccountIds
            : [];

          const rawAccounts = Array.isArray(accData.accounts) ? accData.accounts : [];
          const realAccounts: AdAccount[] = rawAccounts.map((a: any) => ({
            id: a.id,
            accountId: a.accountId || a.id.replace("act_", ""),
            name: a.name || a.id,
            status: a.status || "ACTIVE",
            currency: a.currency || "BRL",
            amountSpent: Number(a.amountSpent || a.spend || 0),
            businessName: a.businessName || null,
          }));

          const bmList: BusinessManagerItem[] =
            Array.isArray(accData.businesses) && accData.businesses.length > 0
              ? accData.businesses.map((b: any) => {
                  const bmAccs = Array.isArray(b.accounts) && b.accounts.length > 0
                    ? b.accounts.map((a: any) => ({
                        id: a.id,
                        accountId: a.accountId || a.id.replace("act_", ""),
                        name: a.name || a.id,
                        status: a.status || "ACTIVE",
                        currency: a.currency || "BRL",
                        amountSpent: Number(a.amountSpent || a.spend || 0),
                        businessName: b.name || a.businessName || null,
                      }))
                    : [];

                  return {
                    id: b.id,
                    name: b.name || `Business Manager (${b.id})`,
                    accounts: bmAccs,
                  };
                })
              : [
                  {
                    id: "bm_main",
                    name: "Business Manager Principal",
                    accounts: realAccounts,
                  },
                ];

          const profileName = accData.profile?.name || accData.diagnostics?.userName || accData.user?.name || "Conta Meta conectada";
          const realProfile: ProfileItem = {
            id: "prof-main",
            name: profileName,
            accountsCount: realAccounts.length,
            businesses: bmList,
            accounts: realAccounts,
          };

          setProfiles([realProfile]);

          // Preserva seleção de BMs e contas salvas no banco
          const savedBmIds: string[] = Array.isArray(accData.selectedBmIds) ? accData.selectedBmIds : [];
          setSelectedBms(savedBmIds);

          if (savedAccountIds.length > 0) {
            setSelectedAccounts(savedAccountIds);
          } else {
            // Não força marcar todas as 19 contas de todas as 13 BMs por padrão
            setSelectedAccounts([]);
          }
        }
      }
      
      if (targetStoreId) {
        const credRes = await fetch(`/api/v1/settings/credentials?store_id=${targetStoreId}`);
        if (credRes.ok) {
          const data = await credRes.json();
          if (data.zedyToken) setZedyToken(data.zedyToken);
          if (data.shopifyToken) setShopifyToken(data.shopifyToken);
          if (data.shopifyClientId) setShopifyClientId(data.shopifyClientId);
          if (data.shopifyClientSecretMasked) setShopifyClientSecret(data.shopifyClientSecretMasked);
          if (data.shopifyShopDomain) setShopifyShopDomain(data.shopifyShopDomain);
          if (data.shopifyConnected) setShopifyConnected(true);
          if (data.shopifyConnectedAt) setShopifyConnectedAt(data.shopifyConnectedAt);
          setWebhookToken(data.webhookToken || "");
          setShopifyWebhookSecret(data.shopifyWebhookSecretSet ? "••••••••••••••••" : "");
          if (data.telegramBotToken) setTelegramBotToken(data.telegramBotToken);
          if (data.telegramChatId) setTelegramChatId(data.telegramChatId);
          if (data.telegramNotifyApproved !== undefined) setTelegramNotifyApproved(data.telegramNotifyApproved);
          if (data.telegramNotifyPending !== undefined) setTelegramNotifyPending(data.telegramNotifyPending);
        }

        try {
          const zedyRes = await fetch(`/api/v1/zedy/credentials?store_id=${encodeURIComponent(targetStoreId)}`);
          if (zedyRes.ok) {
            const zedyData = await zedyRes.json();
            if (zedyData.token) setZedyToken(zedyData.token);
          }
        } catch {}
      }
    } catch (err) {
      console.warn("[Integrations] Erro ao carregar contas reais:", err);
    }
  };

  useEffect(() => {
    loadMetaCredentials();

    if (searchParams.get("shopify_connected") === "true") {
      setSaveSuccessMsg("🎉 Loja Shopify conectada via OAuth com sucesso! Token permanente ativo.");
      setShopifyConnected(true);
    }

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === "FB_OAUTH_SUCCESS") {
        setIsAddProfileModalOpen(false);
        setSaveSuccessMsg(`Perfil ${e.data.profile || ""} conectado com sucesso!`);
        loadMetaCredentials(true);
        setTimeout(() => setSaveSuccessMsg(""), 5000);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [activeStore?.id, storeId, searchParams]);

  // Controles de minimização e expansão de BMs (iniciam minimizadas por padrão)
  const toggleBmExpanded = (bmId: string) => {
    setExpandedBms((prev) => ({ ...prev, [bmId]: !prev[bmId] }));
  };

  const expandAllBms = (bms: BusinessManagerItem[]) => {
    const next: Record<string, boolean> = {};
    bms.forEach((b) => { next[b.id] = true; });
    setExpandedBms(next);
  };

  const collapseAllBms = () => {
    setExpandedBms({});
  };

  // Seleção direta a nível de Business Manager
  const toggleBmSelection = (bm: BusinessManagerItem) => {
    const bmAccountIds = bm.accounts.map((a) => a.id);
    const isCurrentlyActive = selectedBms.includes(bm.id) || bm.accounts.some((a) => selectedAccounts.includes(a.id));

    if (isCurrentlyActive) {
      // Remove BM e desmarca todas as suas contas
      setSelectedBms((prev) => prev.filter((id) => id !== bm.id));
      setSelectedAccounts((prev) => prev.filter((id) => !bmAccountIds.includes(id)));
    } else {
      // Ativa BM e seleciona todas as suas contas
      setSelectedBms((prev) => (prev.includes(bm.id) ? prev : [...prev, bm.id]));
      setSelectedAccounts((prev) => Array.from(new Set([...prev, ...bmAccountIds])));
    }
  };

  // Seleção individual de conta de anúncio
  const toggleAccountSelection = (accId: string, bmId?: string) => {
    setSelectedAccounts((prev) => {
      const exists = prev.includes(accId);
      const next = exists ? prev.filter((id) => id !== accId) : [...prev, accId];
      if (!exists && bmId) {
        setSelectedBms((bms) => (bms.includes(bmId) ? bms : [...bms, bmId]));
      }
      return next;
    });
  };

  const deselectAllBmsAndAccounts = () => {
    setSelectedBms([]);
    setSelectedAccounts([]);
  };

  const [savingPixel, setSavingPixel] = useState(false);

  const handleSavePixelCapi = async () => {
    setSavingPixel(true);
    setSaveSuccessMsg("");
    const targetStoreId = activeStore?.id || storeId || (typeof window !== "undefined" ? localStorage.getItem("atm_active_store_id") : null) || "dckb5g-7d";
    try {
      const res = await fetch("/api/v1/meta/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: targetStoreId,
          platform: "meta",
          pixel_id: pixelId ? pixelId.trim() : undefined,
          access_token: accessToken && accessToken.trim() ? accessToken.trim() : undefined,
          test_event_code: testEventCode ? testEventCode.trim() : undefined,
        }),
      });
      if (res.ok) {
        setSaveSuccessMsg("Configurações do Pixel CAPI salvas com sucesso!");
        setTimeout(() => setSaveSuccessMsg(""), 4000);
      } else {
        const d = await res.json();
        alert("Erro ao salvar: " + (d.error || "Tente novamente"));
      }
    } catch (e: any) {
      alert("Erro ao conectar: " + e.message);
    } finally {
      setSavingPixel(false);
    }
  };

  const handleSaveMeta = async () => {
    setLoading(true);
    setSaveSuccessMsg("");
    const targetStoreId = activeStore?.id || storeId || (typeof window !== "undefined" ? localStorage.getItem("atm_active_store_id") : null) || "dckb5g-7d";
    try {
      const res = await fetch("/api/v1/meta/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_id: targetStoreId,
          platform: "meta",
          selected_bm_ids: selectedBms,
          ad_account_ids: selectedAccounts,
        }),
      });

      if (res.ok) {
        setSaveSuccessMsg(`Configurações salvas! (${selectedBms.length} BM(s) ativas e ${selectedAccounts.length} conta(s) selecionadas)`);
        await loadMetaCredentials(true);
        setTimeout(() => setSaveSuccessMsg(""), 4000);
      } else {
        const data = await res.json();
        alert("Erro ao salvar: " + (data.error || "Tente novamente"));
      }
    } catch (err: any) {
      alert("Erro de conexão ao salvar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, type: "webhook" | "zedy" | "snippet" | "shopify") => {
    navigator.clipboard.writeText(text);
    if (type === "webhook") {
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    } else if (type === "zedy") {
      setCopiedZedy(true);
      setTimeout(() => setCopiedZedy(false), 2000);
    } else if (type === "shopify") {
      setCopiedShopify(true);
      setTimeout(() => setCopiedShopify(false), 2000);
    } else {
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 animate-fade-in font-sans">
      {/* Top Banner de Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl card border border-[#0f2a33] shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae]">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white tracking-tight">Hub Central de Integrações</h2>
              <span className={`text-[11.5px] px-2.5 py-0.5 rounded-full font-semibold border ${
                (metaConnected && profiles.length > 0)
                  ? "bg-[#a3e635]/10 text-[#a3e635] border-[#a3e635]/20"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              }`}>
                {(metaConnected && profiles.length > 0) ? "CONFIGURAÇÃO COMPLETA" : "CONFIGURAÇÃO PENDENTE"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Conecte seus perfis de tráfego, gateways de checkout e sincronize seus dados em tempo real.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleCopy(installSnippet, "snippet")}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 border border-[#0f2a33] transition-all flex items-center gap-2"
          >
            {copiedSnippet ? <Check size={14} className="text-[#a3e635]" /> : <Copy size={14} />}
            {copiedSnippet ? "Copiado!" : "Copiar Pixel Script"}
          </button>
        </div>
      </div>

      {/* Navegação por Abas Estilo Apple */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#070d14]/80 border border-[#0f2a33] overflow-x-auto shadow-inner">
        {[
          { key: "anuncios", label: "Campanhas", icon: Radio, count: (metaConnected && profiles.length > 0) ? "Ativo" : "Inativo" },
          { key: "webhooks", label: "Webhooks & Checkouts", icon: Plug, count: "2" },
          { key: "utms", label: "UTMs", icon: Sliders },
          { key: "pixel", label: "Pixel", icon: Code2 },
          { key: "whatsapp", label: "WhatsApp", icon: MessageSquare },
          { key: "testes", label: "Testes CAPI", icon: FlaskConical },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as TabKey)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-[#22d3ee] text-white shadow-md scale-[1.01]"
                  : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <Icon size={14} className={isActive ? "text-white" : "text-zinc-500"} />
              {tab.label}
              {tab.count && (
                <span
                  className={`text-[11.5px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive ? "bg-white/20 text-white" : "bg-white/[0.06] text-zinc-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── ABA 1: CAMPANHAS ─────────────────────────────────────────────── */}
      {activeTab === "anuncios" && (
        <div className="space-y-4 animate-fade-in">
          {/* Card Principal: Campanhas (Meta Ads) */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl overflow-hidden transition-all">
            {/* Header Accordion Meta */}
            <div
              onClick={() => setMetaExpanded(!metaExpanded)}
              className="p-5 flex items-center justify-between cursor-pointer bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#22d3ee] flex items-center justify-center text-[#020306] shadow-md">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-white tracking-tight">Campanhas (Meta Ads)</h3>
                    {metaConnected && profiles.length > 0 ? (
                      <span className="flex items-center gap-1.5 text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-pulse"></span>
                        Conectado
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[11.5px] px-2.5 py-0.5 rounded-full bg-white/[0.06] text-zinc-400 font-semibold border border-[#0f2a33]">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
                        Não conectado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Rastreamento de contas de anúncio, campanhas, conjuntos, anúncios e conversões via CAPI v23.0
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMetaExpanded(!metaExpanded);
                  }}
                  className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition-colors"
                >
                  {metaExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              </div>
            </div>

            {/* Conteúdo Expansível Meta */}
            {metaExpanded && (
              <div className="p-6 border-t border-[#0f2a33] space-y-6 bg-transparent">
                {/* 1. Gestor de Perfis */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-2">
                      <Layers size={14} className="text-[#22d3ee]" />
                      Conecte seus perfis por aqui:
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRunDiagnosis()}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 border border-[#0f2a33] transition-all flex items-center gap-1.5"
                      >
                        <FlaskConical size={14} className="text-[#22d3ee]" /> Diagnosticar Conexão
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddProfileModalOpen(true)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] shadow-md transition-all flex items-center gap-1.5"
                      >
                        <Plus size={14} /> Adicionar perfil
                      </button>
                    </div>
                  </div>

                  {/* Lista de Perfis Conectados */}
                  {profiles.length === 0 ? (
                    <div className="p-6 rounded-xl bg-white/[0.02] border border-dashed border-[#0f2a33] text-center py-6">
                      <Layers size={24} className="mx-auto text-zinc-600 mb-2" />
                      <p className="text-xs text-zinc-400 font-medium">Nenhum perfil conectado ainda.</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">Clique em "+ Adicionar perfil" para sincronizar suas contas de anúncio.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {profiles.map((prof) => (
                        <div
                          key={prof.id}
                          className="p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33] flex items-center justify-between hover:border-white/[0.12] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#22d3ee] flex items-center justify-center font-semibold text-[#020306] text-xs">
                              {prof.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-white">{prof.name}</span>
                              <span className="text-[11.5px] text-zinc-500 ml-2 font-mono">
                                ({prof.accountsCount} contas sincronizadas)
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20">
                              Ativo
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Seletor de Business Managers e Contas de Anúncio */}
                <div className="space-y-3 pt-2">
                  <div
                    onClick={() => setAccountsExpanded(!accountsExpanded)}
                    className="flex items-center justify-between cursor-pointer p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33] hover:border-white/[0.12] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Radio size={15} className="text-[#22d3ee]" />
                      <span className="text-xs font-semibold text-white">Business Managers & Contas de Anúncio (Meta)</span>
                      <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#22d3ee]/10 text-[#22d3ee] border border-[#22d3ee]/20 font-mono">
                        {selectedBms.length} BM(s) ativas • {selectedAccounts.length} conta(s) selecionadas
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                      <span>{accountsExpanded ? "Recolher Seletor" : "Expandir Seletor"}</span>
                      {accountsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </div>
                  </div>

                  {accountsExpanded && (
                    <div className="space-y-4 pl-1">
                      {profiles.length === 0 ? (
                        <div className="p-5 rounded-xl bg-white/[0.02] border border-[#0f2a33] text-xs text-zinc-500 text-center">
                          Conecte um perfil acima para visualizar e selecionar suas Business Managers e contas.
                        </div>
                      ) : (
                        profiles.map((prof) => {
                          const bms = prof.businesses && prof.businesses.length > 0
                            ? prof.businesses
                            : [{ id: "bm_main", name: "Business Manager Principal", accounts: prof.accounts }];

                          const filteredBms = bms.filter((bm) => {
                            if (!bmSearchTerm.trim()) return true;
                            const term = bmSearchTerm.toLowerCase();
                            return bm.name.toLowerCase().includes(term) || bm.id.toLowerCase().includes(term);
                          });

                          return (
                            <div key={prof.id} className="space-y-3 p-4 rounded-xl bg-black/25 border border-[#0f2a33]">
                              {/* Header do Perfil Conectado */}
                              <div className="flex items-center justify-between text-xs font-semibold text-zinc-200 px-1">
                                <div className="flex items-center gap-2">
                                  <div className="w-5 h-5 rounded-full bg-[#22d3ee] flex items-center justify-center text-[11.5px] text-[#020306] font-semibold">
                                    {prof.name.slice(0, 2).toUpperCase()}
                                  </div>
                                  <span>{prof.name}</span>
                                </div>
                                <span className="text-[11px] text-zinc-400 font-mono">
                                  {selectedBms.length} de {bms.length} BMs ativas • {selectedAccounts.length} contas selecionadas
                                </span>
                              </div>

                              {/* Barra de Ferramentas / Busca & Controles Rápidos */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-[#0f2a33]">
                                <div className="relative flex-1">
                                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                                  <input
                                    type="text"
                                    value={bmSearchTerm}
                                    onChange={(e) => setBmSearchTerm(e.target.value)}
                                    placeholder={`Filtrar entre ${bms.length} Business Managers por nome ou ID...`}
                                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/30 border border-[#0f2a33] text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-[#22d3ee]"
                                  />
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => expandAllBms(bms)}
                                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-semibold text-zinc-300 border border-[#0f2a33] transition-colors"
                                  >
                                    Expandir Todas
                                  </button>
                                  <button
                                    type="button"
                                    onClick={collapseAllBms}
                                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-semibold text-zinc-300 border border-[#0f2a33] transition-colors"
                                  >
                                    Minimizar Todas
                                  </button>
                                  <button
                                    type="button"
                                    onClick={deselectAllBmsAndAccounts}
                                    className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-[11px] font-semibold text-red-400 border border-red-500/20 transition-colors"
                                  >
                                    Desmarcar Todas
                                  </button>
                                </div>
                              </div>

                              {/* Lista de Business Managers (Minimizadas por padrão) */}
                              <div className="space-y-2 pt-1">
                                {filteredBms.length === 0 ? (
                                  <div className="p-4 rounded-xl bg-white/[0.02] border border-[#0f2a33] text-center text-xs text-zinc-500">
                                    Nenhuma Business Manager encontrada para "{bmSearchTerm}".
                                  </div>
                                ) : (
                                  filteredBms.map((bm) => {
                                    const isBmExpanded = !!expandedBms[bm.id];
                                    const selectedInBm = bm.accounts.filter((a) => selectedAccounts.includes(a.id));
                                    const isBmActive = selectedBms.includes(bm.id) || selectedInBm.length > 0;
                                    const allBmAccountsSelected = bm.accounts.length > 0 && selectedInBm.length === bm.accounts.length;

                                    return (
                                      <div
                                        key={bm.id}
                                        className={`rounded-xl border transition-all ${
                                          isBmActive
                                            ? "border-[#22d3ee]/40 bg-[#22d3ee]/5 shadow-sm"
                                            : "border-[#0f2a33] bg-white/[0.02] hover:border-white/[0.12]"
                                        }`}
                                      >
                                        {/* Cabeçalho da BM com Toggle e Informações */}
                                        <div
                                          onClick={() => toggleBmExpanded(bm.id)}
                                          className="p-3.5 flex items-center justify-between cursor-pointer select-none"
                                        >
                                          <div className="flex items-center gap-3 min-w-0">
                                            {/* Checkbox de Ativação da BM */}
                                            <div
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                toggleBmSelection(bm);
                                              }}
                                              title={isBmActive ? "Desativar esta BM e desmarcar suas contas" : "Adicionar esta BM e suas contas à plataforma"}
                                              className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                                                isBmActive
                                                  ? "bg-[#22d3ee] border-[#22d3ee] text-white shadow-sm"
                                                  : "border-zinc-600 bg-white/[0.05] hover:border-zinc-400"
                                              }`}
                                            >
                                              {isBmActive && <Check size={13} strokeWidth={3} />}
                                            </div>

                                            {/* Ícone da BM */}
                                            <div className="w-8 h-8 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae] shrink-0">
                                              <Building2 size={16} />
                                            </div>

                                            <div className="min-w-0">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                <span className={`text-xs font-semibold truncate ${isBmActive ? "text-white" : "text-zinc-300"}`}>
                                                  {bm.name}
                                                </span>
                                                <span className="text-[11.5px] px-1.5 py-0.2 rounded bg-white/[0.06] text-zinc-400 font-mono">
                                                  ID: {bm.id}
                                                </span>
                                                {isBmActive ? (
                                                  <span className="text-[11.5px] px-2 py-0.2 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20 flex items-center gap-1">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-pulse"></span>
                                                    BM Adicionada
                                                  </span>
                                                ) : (
                                                  <span className="text-[11.5px] px-2 py-0.2 rounded-full bg-white/[0.04] text-zinc-500 font-medium border border-[#0f2a33]">
                                                    Não Adicionada
                                                  </span>
                                                )}
                                              </div>
                                              <p className="text-[11.5px] text-zinc-400 mt-0.5">
                                                {selectedInBm.length > 0 ? (
                                                  <span className="text-[#22d3ee] font-semibold">{selectedInBm.length} de {bm.accounts.length} contas ativas</span>
                                                ) : (
                                                  <span>{bm.accounts.length} conta(s) disponível(is)</span>
                                                )}
                                              </p>
                                            </div>
                                          </div>

                                          {/* Controles da Direita */}
                                          <div className="flex items-center gap-2 shrink-0">
                                            {isBmExpanded && bm.accounts.length > 0 && (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  if (allBmAccountsSelected) {
                                                    setSelectedAccounts((prev) => prev.filter((id) => !bm.accounts.some((a) => a.id === id)));
                                                  } else {
                                                    const toAdd = bm.accounts.map((a) => a.id).filter((id) => !selectedAccounts.includes(id));
                                                    setSelectedAccounts((prev) => [...prev, ...toAdd]);
                                                    if (!selectedBms.includes(bm.id)) setSelectedBms((prev) => [...prev, bm.id]);
                                                  }
                                                }}
                                                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-[#0f2a33] text-zinc-300 font-semibold transition-colors"
                                              >
                                                {allBmAccountsSelected ? "Desmarcar Todas" : "Selecionar Todas"}
                                              </button>
                                            )}

                                            <button
                                              type="button"
                                              className="flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-[#0f2a33] text-zinc-300 font-medium transition-colors"
                                            >
                                              <span>{isBmExpanded ? "Recolher" : "Ver Contas"}</span>
                                              {isBmExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                            </button>
                                          </div>
                                        </div>

                                        {/* Grid de Contas (Minimizado por padrão, renderiza apenas se expandido) */}
                                        {isBmExpanded && (
                                          <div className="p-3 border-t border-[#0f2a33] bg-black/20 space-y-2">
                                            {bm.accounts.length === 0 ? (
                                              <p className="text-xs text-zinc-500 italic py-2 text-center">Nenhuma conta de anúncio encontrada nesta Business Manager.</p>
                                            ) : (
                                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {bm.accounts.map((acc) => {
                                                  const isSelected = selectedAccounts.includes(acc.id);
                                                  return (
                                                    <div
                                                      key={acc.id}
                                                      onClick={() => toggleAccountSelection(acc.id, bm.id)}
                                                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                                                        isSelected
                                                          ? "bg-[#22d3ee]/15 border-[#22d3ee]/40 shadow-sm"
                                                          : "bg-white/[0.02] border-[#0f2a33] opacity-70 hover:opacity-100 hover:border-white/[0.12]"
                                                      }`}
                                                    >
                                                      <div className="flex items-center gap-2.5 min-w-0">
                                                        <div
                                                          className={`w-4 h-4 rounded-md flex items-center justify-center border transition-all ${
                                                            isSelected
                                                              ? "bg-[#22d3ee] border-[#22d3ee] text-white"
                                                              : "border-zinc-600 bg-white/[0.05]"
                                                          }`}
                                                        >
                                                          {isSelected && <Check size={11} strokeWidth={3} />}
                                                        </div>
                                                        <div className="truncate">
                                                          <p className="text-xs font-semibold text-white truncate">{acc.name}</p>
                                                          <p className="text-[11.5px] text-zinc-400 font-mono">{acc.id}</p>
                                                        </div>
                                                      </div>
                                                      <div className="text-right shrink-0 ml-2">
                                                        <span className="text-xs font-semibold text-[#a3e635] font-mono">
                                                          {acc.amountSpent > 0
                                                            ? `R$ ${acc.amountSpent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
                                                            : "R$ 0,00"}
                                                        </span>
                                                      </div>
                                                    </div>
                                                  );
                                                })}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>

                {/* Botão e Barra de Salvar Contas Selecionadas */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#0f2a33]">
                  <div className="text-xs text-zinc-400">
                    {saveSuccessMsg ? (
                      <span className="font-semibold text-[#a3e635] flex items-center gap-1.5">
                        <CheckCircle2 size={14} /> {saveSuccessMsg}
                      </span>
                    ) : (
                      <span>💡 <b>Dica:</b> {selectedBms.length} BM(s) ativas e {selectedAccounts.length} conta(s) de anúncio selecionadas para sincronização com as <b>Campanhas</b>.</span>
                    )}
                  </div>
                  <button
                    onClick={handleSaveMeta}
                    disabled={loading}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    Salvar Configurações ({selectedAccounts.length} contas em {selectedBms.length} BMs)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ABA 2: WEBHOOKS & CHECKOUTS ─────────────────────────────────── */}
      {/* ── ABA 2: WEBHOOKS & CHECKOUTS ─────────────────────────────────── */}
      {activeTab === "webhooks" && (
        <div className="space-y-4 animate-fade-in">
          {/* Zedy Gateway Card */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#a3e635] flex items-center justify-center text-black font-semibold text-sm shadow-md">
                  Z
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-white tracking-tight">Zedy Checkout</h3>
                    <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20">
                      API Token Ativo
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Captura instantânea de pedidos pagos e pendentes via Webhook e API de Reconciliação
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300">URL do Webhook Zedy</label>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    readOnly
                    value={zedyWebhookUrl}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono select-all focus:outline-none focus:border-[#a3e635]"
                  />
                  <button
                    onClick={() => handleCopy(zedyWebhookUrl, "zedy")}
                    className="px-4 py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#a3e635]/90 text-black text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer"
                  >
                    {copiedZedy ? <Check size={14} /> : <Copy size={14} />}
                    {copiedZedy ? "Copiado!" : "Copiar"}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-zinc-300">API Token de Reconciliação (Zedy)</label>
                  <span className="text-[11px] text-zinc-400">Exclusivo da sua loja Zedy</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={zedyToken}
                    onChange={(e) => setZedyToken(e.target.value)}
                    placeholder="Cole seu Token da Zedy aqui (zdy_...)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono focus:outline-none focus:border-[#a3e635]"
                  />
                  <button
                    onClick={handleSaveZedyToken}
                    disabled={savingZedy || !zedyToken.trim()}
                    className="px-4 py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#a3e635]/90 text-black text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {savingZedy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    Salvar Token
                  </button>
                  <button
                    onClick={handleSyncZedy}
                    disabled={syncingZedy}
                    title="Informações sobre sincronização"
                    className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-[#0f2a33] disabled:opacity-50 text-white text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {syncingZedy ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                    Sincronizar
                  </button>
                  <button
                    onClick={handleResetAndSyncZedy}
                    disabled={syncingZedy}
                    title="Apaga os webhooks duplicados de hoje e ressincroniza"
                    className="px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="mt-3 p-3.5 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/20 text-[#a5f3fc] text-xs flex items-start gap-2.5 leading-relaxed">
                  <span className="text-sm">💡</span>
                  <div>
                    <span className="font-semibold text-white">Como funciona o rastreio Zedy:</span> Copie a <strong>URL do Webhook Zedy</strong> acima e cole no painel da sua loja Zedy em <em>Configurações &gt; Webhooks</em>. Todas as vendas novas cairão automaticamente no ATM em tempo real. Para importar pedidos anteriores em lote, vá até a aba <a href="/dashboard/orders" className="text-white underline font-semibold hover:text-[#a3e635]">Pedidos</a> e use a importação por JSON.
                  </div>
                </div>
              </div>

              {saveSuccessMsg && (saveSuccessMsg.includes("Sincronização") || saveSuccessMsg.includes("Reset") || saveSuccessMsg.includes("Token")) && (
                <div className="p-3 rounded-xl bg-[#a3e635]/10 border border-[#a3e635]/20 flex items-center gap-2 text-[#a3e635] text-xs font-semibold">
                  <CheckCircle2 size={16} />
                  {saveSuccessMsg}
                </div>
              )}
            </div>
          </div>

          {/* Shopify Official OAuth 2.0 Card */}
          {projectInfo(activeStore).showShopify && (
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-lg transition-all ${shopifyConnected ? "bg-[#a3e635] text-black shadow-md" : "bg-white/[0.06] border border-[#0f2a33]"}`}>
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M21.2 16.5c-1.3 4.1-5.1 5.4-8.8 5.4-3.6 0-7.3-1.4-8.7-5.4C3 14 3.7 9.8 4 8c.2-.9.8-1.5 1.7-1.7l5.9-1c.6-.1 1.2.2 1.5.8.4.8.4 1.7 0 2.5l-2.4 4c-.1.2-.2.5-.2.8.2.8 1.4 1.2 2.2 1.3 1.7.2 3.6.4 5.3.6 1.4.2 2.7 1.3 2.9 2.7.2 1.2.1 2.3-.3 3.5zm-5.7-12c-1.5 0-2.8 1.1-3.2 2.5l-1.3 4c-.1.3 0 .6.2.8l2.2 2c.6.6 1.6.6 2.3.1l2.4-2.1c.4-.3.6-.8.6-1.3l-.2-4c-.1-1.1-1.1-2-2.2-2h-.8zM8.8 5.5l5.2-.9c.7-.1 1.3.4 1.4 1.1l.2 3.8-2.1 1.8-1.5-3.3c-.6-1.3-1.8-2.2-3.2-2.5zm11.7 7.7l-3.3-.4c-1.7-.2-3.4-.4-5.1-.6-.5-.1-1-.2-1.3-.6l-2-1.8c-.3-.3-.4-.7-.3-1.1L9 6.2C8.7 4.9 9.6 3.7 11 3.5l5.9-1c1.5-.3 2.9.7 3.2 2.2l.6 6.8c0 .6-.2 1.1-.6 1.5z"/></svg>
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-semibold text-white">Shopify</h3>
                    {shopifyConnected ? (
                      <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20 flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-pulse" />
                        Loja Conectada e Ativa
                      </span>
                    ) : (
                      <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                        Não Conectada
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {shopifyConnected
                      ? "Pedidos pagos e métricas financeiras reais estão sincronizados via API oficial."
                      : "Conecte sua loja para importar automaticamente todas as vendas reais e calcular o lucro líquido exato."}
                  </p>
                </div>
              </div>
            </div>

            {/* ESTADO 1: JÁ CONECTADO */}
            {shopifyConnected ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-[#a3e635]/30 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-zinc-400 font-semibold block">Loja Vinculada:</span>
                    <span className="text-sm num font-semibold text-[#a3e635]">
                      {shopifyShopDomain || "dckb5g-7d.myshopify.com"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Botão Sincronizar Pedidos Reais */}
                    <button
                      type="button"
                      onClick={() => handleSyncShopify(false)}
                      disabled={syncingShopify}
                      className="px-4 py-2.5 rounded-xl bg-[#a3e635] hover:bg-[#a3e635]/90 text-black text-xs font-semibold transition-all flex items-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {syncingShopify ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                      {syncingShopify ? "Sincronizando Pedidos..." : "Sincronizar Pedidos Reais"}
                    </button>

                    {/* Botão Copiar Link de Reconexão */}
                    <button
                      type="button"
                      onClick={handleCopyShopifyOAuthLink}
                      disabled={generatingOAuthLink}
                      title="Copia o link oficial caso precise autorizar novamente em outro navegador"
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-[#0f2a33] text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      {generatingOAuthLink ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : copiedShopifyAuthLink ? (
                        <Check size={14} className="text-[#a3e635]" />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copiedShopifyAuthLink ? "Link Copiado!" : "Copiar Link"}
                    </button>

                    {/* Botão Desconectar Loja */}
                    <button
                      type="button"
                      onClick={handleDisconnectShopify}
                      title="Desconecta esta loja Shopify do painel ATM"
                      className="px-3.5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 size={14} />
                      Desconectar
                    </button>
                  </div>
                </div>

                {/* Chave de assinatura dos webhooks (também com a loja conectada) */}
                <div className="max-w-xl">
                  <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                    Chave de assinatura dos webhooks
                    {shopifyWebhookSecret.includes("••••") && (
                      <span className="ml-2 text-[11px] text-[#a3e635] font-semibold">✓ salva</span>
                    )}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      autoComplete="off"
                      value={shopifyWebhookSecret}
                      onChange={(e) => setShopifyWebhookSecret(e.target.value)}
                      onFocus={() => {
                        if (shopifyWebhookSecret.includes("••••")) setShopifyWebhookSecret("");
                      }}
                      placeholder="Cole aqui a chave mostrada no admin da Shopify"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] hover:border-white/[0.15] focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] text-xs text-white placeholder:text-zinc-500 font-mono transition-all"
                    />
                    <button
                      type="button"
                      onClick={handleSaveShopifyWebhookSecret}
                      disabled={savingShopifyCreds}
                      className="px-4 py-2.5 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      Salvar chave
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    No admin da Shopify, em Configurações → Notificações → Webhooks, copie o <b>Segredo de assinatura</b> e cole aqui.
                    Os webhooks <span className="font-mono">orders/create</span> e <span className="font-mono">orders/paid</span> devem apontar para{" "}
                    <span className="font-mono break-all">{shopifyWebhookUrl}</span>. Webhooks sem assinatura válida são recusados.
                  </p>
                </div>
              </div>
            ) : (
              /* ESTADO 2: NÃO CONECTADO */
              <div className="space-y-4">
                {/* Input Amigável de Domínio */}
                <div className="max-w-xl">
                  <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                    Nome ou Domínio da sua Loja Shopify
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={shopifyShopDomain}
                      onChange={(e) => setShopifyShopDomain(e.target.value)}
                      placeholder="ex: minhaloja.myshopify.com ou apenas minhaloja"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] hover:border-white/[0.15] focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] text-xs text-white placeholder:text-zinc-500 font-mono transition-all"
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Digite apenas o nome da loja ou o endereço completo (.myshopify.com).
                  </p>
                </div>

                {/* Chave de assinatura dos webhooks da Shopify */}
                <div className="max-w-xl">
                  <label className="block text-xs font-semibold text-zinc-200 mb-1.5">
                    Chave de assinatura dos webhooks
                  </label>
                  <input
                    type="password"
                    autoComplete="off"
                    value={shopifyWebhookSecret}
                    onChange={(e) => setShopifyWebhookSecret(e.target.value)}
                    onFocus={() => {
                      if (shopifyWebhookSecret.includes("••••")) setShopifyWebhookSecret("");
                    }}
                    placeholder="Cole aqui a chave mostrada no admin da Shopify"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] hover:border-white/[0.15] focus:border-[#22d3ee] focus:ring-1 focus:ring-[#22d3ee] text-xs text-white placeholder:text-zinc-500 font-mono transition-all"
                  />
                  <p className="text-[11px] text-zinc-500 mt-1">
                    No admin da Shopify, em Configurações → Notificações → Webhooks, aponte os eventos{" "}
                    <span className="font-mono">orders/create</span> e <span className="font-mono">orders/paid</span> para{" "}
                    <span className="font-mono break-all">{shopifyWebhookUrl}</span> e cole aqui a chave de assinatura exibida na mesma página.
                    Webhooks sem assinatura válida são recusados.
                  </p>
                </div>

                {/* Botões de Conexão */}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  {/* Botão Conectar Agora (1-Clique) */}
                  <button
                    type="button"
                    onClick={handleConnectShopifyOAuth}
                    className="px-5 py-3 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold transition-all flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    <ExternalLink size={15} />
                    ⚡ Conectar Loja Agora (1-Clique)
                  </button>

                  {/* Botão Copiar Link para Outro Navegador */}
                  <button
                    type="button"
                    onClick={handleCopyShopifyOAuthLink}
                    disabled={generatingOAuthLink}
                    title="Copia o link para você colar no navegador onde sua loja Shopify já está aberta"
                    className="px-5 py-3 rounded-xl bg-[#a3e635] hover:bg-[#a3e635]/90 text-black text-xs font-semibold transition-all flex items-center gap-2 shadow-md cursor-pointer"
                  >
                    {generatingOAuthLink ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : copiedShopifyAuthLink ? (
                      <Check size={15} className="text-black" />
                    ) : (
                      <Copy size={15} />
                    )}
                    {copiedShopifyAuthLink
                      ? "✓ Link Copiado! Cole na aba da Shopify"
                      : "📋 Copiar Link para Outro Navegador"}
                  </button>
                </div>

                {/* Mini Guia Visual de 3 Passos */}
                <div className="p-4 rounded-xl bg-white/[0.02] border border-[#0f2a33] flex items-center justify-between text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#22d3ee]/20 text-[#22d3ee] font-semibold flex items-center justify-center text-[11.5px]">1</span>
                    <span>Digite sua loja</span>
                  </div>
                  <span className="text-zinc-600">➔</span>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#a3e635]/20 text-[#a3e635] font-semibold flex items-center justify-center text-[11.5px]">2</span>
                    <span>Clique em Conectar ou Copie o Link</span>
                  </div>
                  <span className="text-zinc-600">➔</span>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#a3e635]/20 text-[#a3e635] font-semibold flex items-center justify-center text-[11.5px]">3</span>
                    <span className="text-[#a3e635] font-semibold">Aprove na Shopify (Pronto!)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Aviso de feedback / Mensagem de sucesso */}
            {saveSuccessMsg && (saveSuccessMsg.includes("Shopify") || saveSuccessMsg.includes("pedidos") || saveSuccessMsg.includes("Link") || saveSuccessMsg.includes("desconectada")) && (
              <div className="p-3 rounded-xl bg-[#a3e635]/10 border border-[#a3e635]/20 flex items-center gap-2 text-[#a3e635] text-xs font-semibold">
                <CheckCircle2 size={16} />
                {saveSuccessMsg}
              </div>
            )}

            {/* Opções Avançadas Colapsadas */}
            <div className="pt-3 border-t border-[#0f2a33]">
              <button
                type="button"
                onClick={() => setShowAdvancedShopify(!showAdvancedShopify)}
                className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
              >
                <span>⚙️ {showAdvancedShopify ? "Ocultar configurações avançadas de desenvolvedor" : "Configurações avançadas (Custom App / Chaves Próprias)"}</span>
              </button>

              {showAdvancedShopify && (
                <div className="mt-3 p-5 rounded-xl bg-black/25 border border-[#0f2a33] space-y-3">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Por padrão, o ATM utiliza as credenciais seguras oficiais do App da plataforma. Se você criou seu próprio Custom App no Shopify Partners e deseja usar chaves customizadas, edite abaixo:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Client ID Personalizado
                      </label>
                      <input
                        type="text"
                        value={shopifyClientId}
                        onChange={(e) => setShopifyClientId(e.target.value)}
                        placeholder="58504954bae6d390c53081c82eaf76b1"
                        className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[#0f2a33] text-xs text-zinc-200 font-mono focus:outline-none focus:border-[#22d3ee]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                        Client Secret Personalizado
                      </label>
                      <input
                        type="password"
                        value={shopifyClientSecret}
                        onChange={(e) => setShopifyClientSecret(e.target.value)}
                        placeholder="shpss_..."
                        className="w-full px-3 py-2 rounded-xl bg-black/30 border border-[#0f2a33] text-xs text-zinc-200 font-mono focus:outline-none focus:border-[#22d3ee]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#0f2a33]">
                    <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                      Ou Token Admin Manual (shpat_...)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={shopifyToken}
                        onChange={(e) => setShopifyToken(e.target.value)}
                        placeholder="shpat_xxxxxxxxxxxxxxxxxxxxxxxx"
                        className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-[#0f2a33] text-xs text-zinc-200 font-mono focus:outline-none focus:border-[#22d3ee]"
                      />
                      <button
                        type="button"
                        onClick={handleSaveShopifyToken}
                        disabled={syncingShopify || !shopifyToken.trim()}
                        className="px-4 py-2 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
                      >
                        Salvar Token
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          )}

          {/* Vega Checkout Card */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#c084fc] flex items-center justify-center text-[#020306] font-semibold text-sm shadow-md shadow-[#c084fc]/20">
                  V
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Vega Checkout</h3>
                  <p className="text-xs text-zinc-400">Webhook de pós-venda para carrinhos e pedidos Vega</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={vegaWebhookUrl}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono select-all focus:outline-none"
              />
              <button
                onClick={() => handleCopy(vegaWebhookUrl, "webhook")}
                className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-semibold border border-[#0f2a33] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedWebhook ? <Check size={14} className="text-[#a3e635]" /> : <Copy size={14} />}
                {copiedWebhook ? "Copiado!" : "Copiar URL"}
              </button>
            </div>
          </div>

          {/* Telegram Integration */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div className="flex items-start gap-4 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#22d3ee]/15 border border-[#22d3ee]/25 flex items-center justify-center shrink-0 text-[#22d3ee]">
                <AlertCircle size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-white mb-1">Telegram (Notificações no Celular)</h3>
                <p className="text-xs text-zinc-400">Receba alertas em tempo real no app do Telegram (100% grátis) quando ocorrerem vendas.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Bot Token (via BotFather)</label>
                  <input
                    type="text"
                    value={telegramBotToken}
                    onChange={(e) => setTelegramBotToken(e.target.value)}
                    placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                    className="mt-2 w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono focus:outline-none focus:border-[#22d3ee]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-300">Chat ID</label>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      value={telegramChatId}
                      onChange={(e) => setTelegramChatId(e.target.value)}
                      placeholder="-1001234567890"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono focus:outline-none focus:border-[#22d3ee]"
                    />
                    <button
                      onClick={handleSaveTelegram}
                      disabled={savingTelegram || !telegramBotToken.trim() || !telegramChatId.trim()}
                      className="px-4 py-2.5 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] disabled:opacity-50 text-[#020306] text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer"
                    >
                      {savingTelegram ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                      Salvar
                    </button>
                    <button
                      onClick={handleTestTelegram}
                      disabled={testingTelegram || !telegramBotToken.trim() || !telegramChatId.trim()}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-50 text-white text-xs font-semibold border border-[#0f2a33] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {testingTelegram ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                      Testar
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={telegramNotifyApproved}
                      onChange={(e) => setTelegramNotifyApproved(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-10 h-5.5 rounded-full transition-colors ${telegramNotifyApproved ? 'bg-[#a3e635]' : 'bg-white/[0.08] border border-white/[0.1]'}`}></div>
                    <div className={`absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform ${telegramNotifyApproved ? 'translate-x-4.5' : 'translate-x-0'}`}></div>
                  </div>
                  <span className="text-xs text-zinc-300 font-semibold group-hover:text-white transition-colors">
                    Notificar Vendas Aprovadas (💰)
                  </span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={telegramNotifyPending}
                      onChange={(e) => setTelegramNotifyPending(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-10 h-5.5 rounded-full transition-colors ${telegramNotifyPending ? 'bg-[#22d3ee]' : 'bg-white/[0.08] border border-white/[0.1]'}`}></div>
                    <div className={`absolute left-1 top-1 w-3.5 h-3.5 bg-white rounded-full transition-transform ${telegramNotifyPending ? 'translate-x-4.5' : 'translate-x-0'}`}></div>
                  </div>
                  <span className="text-xs text-zinc-300 font-semibold group-hover:text-white transition-colors">
                    Notificar Vendas Pendentes / Cartão Recusado / Pix Gerado (🟡)
                  </span>
                </label>
              </div>
              
              {saveSuccessMsg && saveSuccessMsg.includes("Telegram") && (
                <div className="p-3 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/20 flex items-center gap-2 text-[#22d3ee] text-xs font-semibold">
                  <Check size={14} />
                  {saveSuccessMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 2.8: TESTES CAPI ───────────────────────────────────────── */}
      {activeTab === "testes" && (
        <div className="animate-fade-in pt-4 space-y-6">
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 text-purple-400">
                <FlaskConical size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-white mb-1">Central de Testes CAPI</h3>
                <p className="text-xs text-zinc-400">Envie eventos de teste diretamente para o Pixel da Meta para validar sua integração sem precisar fazer compras reais.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-zinc-300">Código de Teste do Gerenciador de Eventos (TESTxxxxx)</label>
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={testEventCode}
                    onChange={(e) => setTestEventCode(e.target.value.toUpperCase())}
                    placeholder="Ex: TEST12345"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono focus:outline-none focus:border-purple-400"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!testEventCode.startsWith("TEST")) {
                        alert("O código deve começar com TEST (ex: TEST12345)");
                        return;
                      }
                      
                      try {
                        const btn = document.getElementById("btn-test-purchase");
                        if (btn) btn.innerHTML = "Enviando...";
                        
                        const res = await fetch("/api/v1/meta/test-event", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            store_id: storeId,
                            test_event_code: testEventCode,
                            event_name: "Purchase"
                          })
                        });
                        const data = await res.json();
                        if (res.ok) {
                          alert("✅ Evento Purchase enviado com sucesso! Verifique a aba de Eventos de Teste no seu Meta.");
                        } else {
                          alert("❌ Erro: " + data.error);
                        }
                      } catch (err: any) {
                        alert("Erro de conexão: " + err.message);
                      } finally {
                        const btn = document.getElementById("btn-test-purchase");
                        if (btn) btn.innerHTML = "Disparar Teste: Purchase (Venda)";
                      }
                    }}
                    id="btn-test-purchase"
                    disabled={!testEventCode.trim() || !testEventCode.startsWith("TEST")}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold transition-all shadow-md shadow-purple-600/25 cursor-pointer"
                  >
                    Disparar Teste: Purchase (Venda)
                  </button>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20">
                <h4 className="text-xs font-semibold text-purple-400 flex items-center gap-2 mb-2">
                  <ShieldCheck size={14} />
                  Como validar seus eventos:
                </h4>
                <ol className="text-xs text-zinc-400 space-y-1.5 list-decimal list-inside">
                  <li>Acesse o <b>Gerenciador de Eventos da Meta</b> e abra o seu Pixel.</li>
                  <li>Vá na aba <b>Eventos de Teste</b>.</li>
                  <li>Copie o código gerado em <i>Testar eventos do servidor</i>.</li>
                  <li>Cole no campo acima e dispare o teste.</li>
                  <li>O evento aparecerá no Facebook em cerca de 5 a 15 segundos.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 2.5: UTMs ───────────────────────────────────────── */}
      {activeTab === "utms" && (
        <div className="animate-fade-in pt-4">
          <UtmBuilderPage />
        </div>
      )}

      {/* ── ABA 2.9: WHATSAPP ───────────────────────────────────────── */}
      {activeTab === "whatsapp" && (
        <div className="space-y-6 animate-fade-in">
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#a3e635]/20 border border-[#a3e635]/30 flex items-center justify-center text-[#a3e635] shadow-md">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-white tracking-tight">WhatsApp Direct Notifications & Recovery</h3>
                    <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-[#a3e635]/10 text-[#a3e635] font-semibold border border-[#a3e635]/20">
                      Disponível
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Notificações de vendas e recuperação de carrinhos e boletos via WhatsApp.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white/[0.02] border border-[#0f2a33] space-y-3">
              <p className="text-xs text-zinc-300 leading-relaxed">
                As notificações instantâneas de pedidos no seu celular podem ser configuradas via <b>Telegram</b> (gratuito e instantâneo na aba de Webhooks) ou você pode automatizar fluxos de recuperação de abandono.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("webhooks")}
                  className="px-4 py-2.5 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Plug size={14} /> Configurar Alertas de Venda no Celular (Telegram)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ABA 3: PIXEL & SCRIPT ───────────────────────────────────────── */}
      {activeTab === "pixel" && (
        <div className="space-y-6 animate-fade-in">
          {/* Card 1: Configurações do Pixel & CAPI */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                <Code2 size={16} className="text-[#22d3ee]" />
                Configurações do Meta Pixel & Conversions API (CAPI)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Defina o Dataset / Pixel ID e o Token da CAPI para disparo dos eventos de rastreamento server-side.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Code2 size={14} className="text-[#22d3ee]" />
                  Pixel ID Meta (Dataset)
                </label>
                <input
                  type="text"
                  value={pixelId}
                  onChange={(e) => setPixelId(e.target.value)}
                  placeholder="Ex: 1104875232197441"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-white font-mono focus:border-[#22d3ee] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-[#a3e635]" />
                    Token de Acesso (CAPI)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="text-[11.5px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    {showToken ? <EyeOff size={12} /> : <Eye size={12} />}
                    {showToken ? "Ocultar" : "Exibir"}
                  </button>
                </label>
                <input
                  type={showToken ? "text" : "password"}
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder={hasSavedTokenInDb ? "•••••••••••••••••••••••••••••••••••• (Salvo no Banco)" : "Cole seu token EAAB..."}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-white font-mono focus:border-[#22d3ee] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#0f2a33]">
              <div className="text-xs">
                {saveSuccessMsg && (
                  <span className="font-semibold text-[#a3e635] flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> {saveSuccessMsg}
                  </span>
                )}
              </div>
              <button
                onClick={handleSavePixelCapi}
                disabled={savingPixel}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {savingPixel ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Salvar Configurações do Pixel CAPI
              </button>
            </div>
          </div>

          {/* Card 2: Script Universal */}
          {projectInfo(activeStore).showShopify && (
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight">Script Universal de Rastreamento ATM</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Cole este código antes da tag <code className="text-[#22d3ee]">&lt;/head&gt;</code> no arquivo <code className="text-[#22d3ee]">theme.liquid</code> da sua Shopify.
                </p>
              </div>
              <button
                onClick={() => handleCopy(installSnippet, "snippet")}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                {copiedSnippet ? <Check size={14} /> : <Copy size={14} />}
                {copiedSnippet ? "Copiado!" : "Copiar Script"}
              </button>
            </div>

            <pre className="p-5 rounded-xl bg-black/40 border border-[#0f2a33] text-zinc-300 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-72 select-all">
              {installSnippet}
            </pre>
          </div>
          )}

          {/* Card 3: Página própria (infoproduto / web app) + API de conversões */}
          <div className="rounded-xl border border-[#0f2a33] card shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight">Página própria: infoproduto e web app</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Para páginas fora da Shopify (WordPress, Elementor, site próprio, web app). Cole antes de{" "}
                  <code className="text-[#22d3ee]">&lt;/head&gt;</code> em todas as páginas e troque os dados da oferta.
                </p>
              </div>
              <button
                onClick={() => copyWithKey(ownPageSnippet, "ownPage")}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] transition-all flex items-center gap-1.5 shadow-md cursor-pointer shrink-0"
              >
                {copiedKey === "ownPage" ? <Check size={14} /> : <Copy size={14} />}
                {copiedKey === "ownPage" ? "Copiado!" : "Copiar script"}
              </button>
            </div>
            <pre className="p-5 rounded-xl bg-black/40 border border-[#0f2a33] text-zinc-300 font-mono text-[11px] overflow-x-auto leading-relaxed select-all">
              {ownPageSnippet}
            </pre>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-white">Como usar na página</p>
                <button
                  onClick={() => copyWithKey(ownPageUsage, "ownUsage")}
                  className="text-[11px] font-semibold text-[#22d3ee] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === "ownUsage" ? <Check size={12} /> : <Copy size={12} />}
                  {copiedKey === "ownUsage" ? "Copiado!" : "Copiar exemplos"}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-black/40 border border-[#0f2a33] text-zinc-400 font-mono text-[11px] overflow-x-auto leading-relaxed">
                {ownPageUsage}
              </pre>
            </div>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-white">API de conversões (do seu servidor)</p>
              <p className="text-xs text-zinc-400">
                Sua API de PIX ou seu web app avisam o ATM quando a venda é paga, a assinatura renova ou há reembolso.
                Guarde o token só no servidor. Manual completo em <code className="text-[#22d3ee]">docs/API_CONVERSOES.md</code>.
              </p>
              {[
                { key: "apiUrl", label: "POST", value: conversionsApiUrl },
                { key: "apiAuth", label: "Cabeçalho", value: conversionsAuthHeader },
              ].map((row) => (
                <div key={row.key} className="flex items-center gap-2">
                  <span className="w-20 shrink-0 text-[11px] font-semibold text-zinc-500">{row.label}</span>
                  <input
                    type="text"
                    readOnly
                    value={row.value}
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-zinc-300 font-mono select-all focus:outline-none"
                  />
                  <button
                    onClick={() => copyWithKey(row.value, row.key)}
                    disabled={row.key === "apiAuth" && !webhookToken}
                    className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white text-xs font-semibold border border-[#0f2a33] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-40"
                  >
                    {copiedKey === row.key ? <Check size={14} className="text-[#a3e635]" /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: ADICIONAR PERFIL META (OAuth / Token) ───────────────── */}
      {isAddProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#070d14] border border-[#0f2a33] rounded-xl p-6 md:p-8 max-w-lg w-full shadow-2xl space-y-6 text-white relative animate-scale-in">
            {/* Header com Ícone e Fechar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#22d3ee] flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white tracking-tight">Conectar Perfil Meta Ads</h3>
                  <p className="text-xs text-zinc-400">Importe e vincule suas contas de anúncio</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddProfileModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Alternador de Modo: OAuth vs Token */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setModalTab("oauth")}
                className={`py-2 rounded-xl transition-all ${
                  modalTab === "oauth" ? "bg-[#22d3ee] text-white shadow-md" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Facebook Login (OAuth)
              </button>
              <button
                type="button"
                onClick={() => setModalTab("token")}
                className={`py-2 rounded-xl transition-all ${
                  modalTab === "token" ? "bg-[#22d3ee] text-white shadow-md" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Inserir Token Direto (BM)
              </button>
            </div>

            {/* Conteúdo Aba OAuth */}
            {modalTab === "oauth" && (
              <div className="space-y-4 text-center py-2">
                <p className="text-xs text-zinc-300 leading-relaxed px-2">
                  Clique no botão abaixo para abrir a janela de autorização oficial da Meta. Você poderá escolher quais contas de anúncio deseja sincronizar com o ATM.
                </p>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-[#0f2a33] text-left space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#22d3ee]">
                    <ShieldCheck size={16} className="text-[#a3e635]" />
                    Permissões Seguras Solicitadas:
                  </div>
                  <ul className="text-[11px] text-zinc-400 space-y-1 list-disc list-inside">
                    <li>Leitura de Campanhas e Gastos (<code className="text-[#22d3ee]">ads_read</code>)</li>
                    <li>Gestão de Públicos e Otimização (<code className="text-[#22d3ee]">ads_management</code>)</li>
                    <li>Acesso à Business Manager (<code className="text-[#22d3ee]">business_management</code>)</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleOpenMetaOAuth}
                  className="w-full py-3.5 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ExternalLink size={16} /> Abrir Janela do Facebook Login
                </button>
              </div>
            )}

            {/* Conteúdo Aba Token Direto */}
            {modalTab === "token" && (
              <form onSubmit={handleAddProfileViaToken} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Nome do Perfil / Gestor</label>
                  <input
                    type="text"
                    required
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                    placeholder="Ex: Naome Tavares - Contingência 02"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-white focus:border-[#22d3ee] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300">Token de Acesso do Perfil (EAAB...)</label>
                  <textarea
                    required
                    rows={3}
                    value={newProfileToken}
                    onChange={(e) => setNewProfileToken(e.target.value)}
                    placeholder="Cole seu token de longa duração gerado no Graph API Explorer ou BM..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#0f2a33] text-xs text-white font-mono focus:border-[#22d3ee] focus:outline-none"
                  />
                </div>

                {addProfileError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{addProfileError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={addingProfileLoading}
                  className="w-full py-3.5 rounded-xl bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {addingProfileLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  Testar e Conectar Perfil
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal de Diagnóstico Meta em Tempo Real */}
      {isDiagnosisModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-fade-in">
          <div className="w-full max-w-2xl bg-[#070d14] border border-[#0f2a33] rounded-xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#0f2a33] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#0a121b] border border-[#0f2a33] flex items-center justify-center text-[#8ba4ae]">
                  <FlaskConical size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Diagnóstico da Conexão Meta Graph API</h3>
                  <p className="text-[11px] text-zinc-400">Raio-X em tempo real do token, permissões e contas retornadas pelo Facebook</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDiagnosisModalOpen(false)}
                className="text-zinc-400 hover:text-white text-xs px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {runningDiagnosis ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 size={32} className="animate-spin text-[#22d3ee] mx-auto" />
                <p className="text-xs text-zinc-300 font-semibold">Consultando Meta Graph API v23.0...</p>
                <p className="text-[11px] text-zinc-500">Testando /me, /me/permissions, /me/adaccounts e /me/businesses...</p>
              </div>
            ) : diagnosisData ? (
              <div className="space-y-4">
                {/* Resumo do Status */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33]">
                    <span className="text-[11.5px] text-zinc-400 font-semibold uppercase">Token Banco</span>
                    <p className="text-xs font-semibold text-white mt-1">
                      {diagnosisData.database?.found_in_store ? "Loja Atual" : (diagnosisData.database?.found_in_fallback ? "Fallback Ativo" : "Não Encontrado")}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33]">
                    <span className="text-[11.5px] text-zinc-400 font-semibold uppercase">Validade Meta</span>
                    <p className={`text-xs font-semibold mt-1 ${diagnosisData.diagnosis_summary?.token_valid ? "text-[#a3e635]" : "text-red-400"}`}>
                      {diagnosisData.diagnosis_summary?.token_valid ? "Válido (Ativo)" : "Inválido / Expirado"}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33]">
                    <span className="text-[11.5px] text-zinc-400 font-semibold uppercase">Contas Descobertas</span>
                    <p className="text-xs font-semibold text-[#22d3ee] mt-1">
                      {diagnosisData.diagnosis_summary?.total_accounts_found || 0} conta(s)
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[#0f2a33]">
                    <span className="text-[11.5px] text-zinc-400 font-semibold uppercase">BMs Encontradas</span>
                    <p className="text-xs font-semibold text-[#c084fc] mt-1">
                      {diagnosisData.diagnosis_summary?.total_bms_found || 0} BM(s)
                    </p>
                  </div>
                </div>

                {/* Recomendações e Diagnóstico */}
                {diagnosisData.diagnosis_summary?.recommendations?.length > 0 && (
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-[#0f2a33] space-y-1.5">
                    <span className="text-xs font-semibold text-[#22d3ee] flex items-center gap-1.5">
                      <Sparkles size={14} className="text-[#22d3ee]" /> Diagnóstico do Sistema:
                    </span>
                    {diagnosisData.diagnosis_summary.recommendations.map((rec: string, i: number) => (
                      <p key={i} className="text-xs text-zinc-300 leading-relaxed">
                        • {rec}
                      </p>
                    ))}
                  </div>
                )}

                {/* Visualizador do JSON Bruto */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400">Resposta Bruta da Graph API:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(JSON.stringify(diagnosisData, null, 2), "snippet")}
                      className="text-[11.5px] px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Copy size={11} /> Copiar JSON
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-black/40 border border-[#0f2a33] text-[11.5px] text-zinc-300 font-mono overflow-x-auto max-h-60">
                    {JSON.stringify(diagnosisData, null, 2)}
                  </pre>
                </div>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t border-[#0f2a33] pt-4">
              <button
                type="button"
                onClick={() => handleRunDiagnosis()}
                disabled={runningDiagnosis}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#22d3ee] hover:bg-[#67e8f9] text-[#020306] transition-all flex items-center gap-2 shadow-md cursor-pointer"
              >
                <RefreshCw size={13} className={runningDiagnosis ? "animate-spin" : ""} />
                Testar Novamente
              </button>
              <button
                type="button"
                onClick={() => setIsDiagnosisModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-[#0f2a33] transition-all cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function IntegrationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-400 text-sm">Carregando integrações...</div>}>
      <IntegrationsContent />
    </Suspense>
  );
}
