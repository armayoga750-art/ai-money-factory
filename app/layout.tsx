import type { Metadata } from "next";
import "./globals.css";
import ServiceWorkerRegister from "./ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "AI Money Factory",
  description: "Studio produksi konten edukasi, humor, motivasi, dan keuangan berbantuan AI.",
  applicationName: "AI Money Factory",
  appleWebApp: { capable: true, title: "Money Factory", statusBarStyle: "black-translucent" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><ServiceWorkerRegister />{children}</body></html>;
}
