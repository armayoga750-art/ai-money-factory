/**
 * Central catalogue for AI Money Factory capabilities.
 * Keep this registry descriptive: a module is not considered active
 * until its implementation, permissions, and tests exist.
 */

export type AiModuleId =
  | "content"
  | "design"
  | "marketing"
  | "affiliate"
  | "finance"
  | "customer-service"
  | "research"
  | "developer"
  | "translation"
  | "automation";

export type AiModule = {
  id: AiModuleId;
  name: string;
  description: string;
  phase: "active" | "planned";
  requiresApproval: boolean;
};

export const AI_MODULES: readonly AiModule[] = [
  {
    id: "content",
    name: "Konten AI",
    description: "Ide, naskah, caption, dan paket video pendek.",
    phase: "active",
    requiresApproval: true,
  },
  {
    id: "design",
    name: "Desain AI",
    description: "Konsep visual, poster, katalog, dan materi promosi.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "marketing",
    name: "Marketing AI",
    description: "Strategi pemasaran, penawaran, dan kalender promosi.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "affiliate",
    name: "Affiliate AI",
    description: "Riset produk dan draf materi promosi affiliate.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "finance",
    name: "Keuangan AI",
    description: "Perhitungan biaya, omzet, margin, dan laporan.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "customer-service",
    name: "Layanan Pelanggan AI",
    description: "Draf jawaban pelanggan dan bantuan pesanan.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "research",
    name: "Riset AI",
    description: "Riset topik, tren, dan peluang bisnis berbasis sumber.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "developer",
    name: "Developer AI",
    description: "Bantuan analisis kode, dokumentasi, dan pengujian.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "translation",
    name: "Penerjemah AI",
    description: "Terjemahan dan adaptasi bahasa.",
    phase: "planned",
    requiresApproval: true,
  },
  {
    id: "automation",
    name: "Otomatisasi AI",
    description: "Alur kerja terjadwal dengan izin dan batas tindakan.",
    phase: "planned",
    requiresApproval: true,
  },
] as const;
