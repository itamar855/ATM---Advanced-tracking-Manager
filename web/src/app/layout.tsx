import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { StoreProvider } from "@/contexts/StoreContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import PwaRegister from "@/components/pwa/PwaRegister";
import "./globals.css";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-num",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#020306",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "ATM PRO — Advanced Tracking Manager",
  description:
    "Plataforma avançada de tracking e rastreamento de campanhas Meta Ads para Shopify. Maximize seu ROAS com tracking server-side preciso.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ATM PRO",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  keywords: [
    "tracking",
    "meta ads",
    "facebook ads",
    "shopify",
    "CAPI",
    "conversions API",
    "rastreamento",
    "campanhas",
    "ROAS",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} ${mono.variable} font-sans antialiased bg-[#020306] text-zinc-100`}>
        <StoreProvider>
          <NotificationProvider>
            <PwaRegister />
            {children}
          </NotificationProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
