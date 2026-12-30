import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Money Factory",
  description: "Studio produksi konten edukasi, humor, motivasi, dan keuangan berbantuan AI."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
