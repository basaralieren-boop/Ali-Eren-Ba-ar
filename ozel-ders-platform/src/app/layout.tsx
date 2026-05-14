import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Özel Ders OS — Bağımsız eğitmen & koç",
  description:
    "Öğrenci onboarding, İyzico ödeme, ders planı, ödev takibi ve veli WhatsApp otomasyonları.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
