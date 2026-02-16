import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RozakLapor - Portal Laporan Kejahatan Digital",
  description: "Portal publik untuk melaporkan dan mengakses informasi kasus scammer, penipuan, dan kejahatan digital lainnya.",
  keywords: ["lapor", "penipuan", "scammer", "kejahatan digital", "pengaduan"],
  authors: [{ name: "Rozak Kairos" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}
