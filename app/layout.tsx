import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { NexoAuthProvider } from "@/contexts/NexoAuthProvider";
import { NexoConfirmProvider } from "@/contexts/NexoConfirmProvider";
import ServiceWorkerRegistration from "@/components/pwa/ServiceWorkerRegistration";

// Nonces CSP são únicos por requisição; páginas com nonce não podem ser pré-renderizadas estaticamente.
export const dynamic = "force-dynamic";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NEXO | Gestão Pessoal",
  description:
    "NEXO: sua plataforma inteligente para organizar finanças, rotina, objetivos e vida pessoal.",
  applicationName: "NEXO",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  icons: {
    icon: [
      { url: "/icons/nexo-192.svg", type: "image/svg+xml", sizes: "192x192" },
      { url: "/icons/nexo-512.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: [{ url: "/icons/nexo-192.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "NEXO | Gestão Pessoal",
    description:
      "Planeje com clareza, organize suas prioridades e construa seus resultados.",
    siteName: "NEXO",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NEXO | Gestão Pessoal",
    description: "Sua plataforma inteligente de gestão pessoal.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        <NexoConfirmProvider>
          <NexoAuthProvider>{children}</NexoAuthProvider>
        </NexoConfirmProvider>
        <ServiceWorkerRegistration />
        <Analytics />
      </body>
    </html>
  );
}
