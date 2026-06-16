import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SyncBridge · Amazon → Mercado Libre Automation",
  description:
    "Plataforma B2B de automatización para importar, publicar y sincronizar productos desde Amazon hacia Mercado Libre.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: "var(--font-sans)" }}>{children}</body>
    </html>
  );
}
