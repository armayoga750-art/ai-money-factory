import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Provider = "gemini" | "groq" | "openai";

function readOutput(provider: Provider, data: any): string {
  if (provider === "gemini") return (data.steps || []).filter((s: any) => s.type === "model_output").flatMap((s: any) => s.content || []).map((p: any) => p.text || "").join("");
  if (provider === "groq") return data.choices?.[0]?.message?.content || "";
  return data.output?.flatMap((item: any) => item.content || []).find((part: any) => part.type === "output_text")?.text || "";
}

function parseVideos(text: string) {
  const cleaned = text.trim().replace(/^\`\`\`(?:json)?\s*/i, "").replace(/\s*\`\`\`$/, "");
  let parsed: any;
  try { parsed = JSON.parse(cleaned); }
  catch {
    const start = cleaned.indexOf("{"), end = cleaned.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("Jawaban AI bukan JSON.");
    parsed = JSON.parse(cleaned.slice(start, end + 1));
  }
  if (!Array.isArray(parsed.videos) || parsed.videos.length !== 3) throw new Error("AI tidak menghasilkan tepat 3 konsep video.");
  const valid = parsed.videos.every((v: any) =>
    v && typeof v.title === "string" && typeof v.narration === "string" &&
    typeof v.visual_prompt === "string" && Array.isArray(v.scenes) &&
    typeof v.caption === "string" && Array.isArray(v.hashtags)
  );
  if (!valid) throw new Error("Struktur salah satu konsep video belum lengkap.");
  return parsed.videos;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim().slice(0, 500);
    const source = String(body.source || "").trim().slice(0, 2000);
    const notes = String(body.notes || "").trim().slice(0, 12000);
    const style = String(body.style || "Campuran animasi dan footage").slice(0, 300);
    const platform = String(body.platform || "Facebook Reels").slice(0, 100);
    const duration = String(body.duration || "30 detik").slice(0, 30);
    if (!topic && !notes) return NextResponse.json({ error: "Isi topik atau ringkasan materi." }, { status: 400 });

    const prompt = [
      "Anda adalah produser konten video pendek profesional berbahasa Indonesia.",
      "Buat TEPAT 3 paket video yang berbeda dari materi yang diberikan.",
      "Topik: " + (topic || "-"), "URL referensi: " + (source || "-"),
      "Catatan atau ringkasan materi: " + (notes || "-"),
      "Gaya visual: " + style, "Platform: " + platform, "Durasi target: " + duration,
      "Sudut paket: pertama edukasi, kedua humor yang relevan, ketiga motivasi atau keuangan.",
      "Setiap video wajib punya theme, title, hook, narration, dialogue, scenes (array string), visual_prompt, caption, hashtags (array), cta.",
      "Narasi siap dibacakan AI. Jangan masukkan arahan kamera ke dalam narasi.",
      "Jangan mengaku sudah membaca URL. Gunakan hanya ringkasan yang disediakan; jika informasi tidak cukup, tulis catatan verifikasi.",
      "Jangan menjanjikan hasil uang, keuntungan investasi, atau monetisasi pasti. Hindari menyalin kalimat panjang dari sumber.",
      'Kembalikan JSON valid saja: {"videos":[{"theme":"Edukasi","title":"...","hook":"...","narration":"...","dialogue":"...","scenes":["..."],"visual_prompt":"...","caption":"...","hashtags":["#..."],"cta":"..."}]}'
    ].join("\n");

    const providers: { id: Provider; key?: string; model: string; endpoint: string }[] = [
      { id: "gemini", key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", endpoint: "https://generativelanguage.googleapis.com/v1beta/interactions" },
      { id: "groq", key: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || "openai/gpt-oss-20b", endpoint: "https://api.groq.com/openai/v1/chat/completions" },
      { id: "openai", key: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL || "gpt-4.1-mini", endpoint: "https://api.openai.com/v1/responses" }
    ];
    const available = providers.filter(p => Boolean(p.key));
    if (!available.length) return NextResponse.json({ error: "Belum ada API key untuk membuat konten. Pasang GEMINI_API_KEY, GROQ_API_KEY, atau OPENAI_API_KEY." }, { status: 503 });

    const failures: string[] = [];
    for (const provider of available) {
      try {
        const isGemini = provider.id === "gemini", isGroq = provider.id === "groq";
        const response = await fetch(provider.endpoint, {
          method: "POST",
          headers: isGemini
            ? { "Content-Type": "application/json", "x-goog-api-key": provider.key! }
            : { "Content-Type": "application/json", Authorization: "Bearer " + provider.key! },
          body: isGemini
            ? JSON.stringify({ model: provider.model, input: prompt })
            : isGroq
              ? JSON.stringify({ model: provider.model, messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" }, temperature: 0.7 })
              : JSON.stringify({ model: provider.model, input: prompt, text: { format: { type: "json_object" } } })
        });
        const raw = await response.text();
        let data: any;
        try { data = JSON.parse(raw); } catch { throw new Error("Respons layanan bukan JSON."); }
        if (!response.ok) throw new Error(String(data?.error?.message || "Permintaan AI gagal.").slice(0, 220));
        const output = readOutput(provider.id, data);
        if (!output) throw new Error("AI tidak mengembalikan teks.");
        const videos = parseVideos(output);
        return NextResponse.json({ videos, provider_used: provider.id, model: provider.model, fallback_used: failures.length > 0 });
      } catch (error) {
        failures.push(provider.id + ": " + (error instanceof Error ? error.message : "gagal"));
      }
    }
    console.error("[AI Money Factory] all content providers failed:", failures.join(" | "));
    return NextResponse.json({ error: "Semua AI konten gagal. " + failures.join(" | ") }, { status: 502 });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    console.error("[AI Money Factory] generate failed:", detail);
    return NextResponse.json({ error: "Permintaan tidak dapat diproses. " + detail.slice(0, 180) }, { status: 400 });
  }
}
