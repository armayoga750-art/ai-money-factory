import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim();
    const style = String(body.style || "Campuran edukasi, humor, motivasi, dan keuangan");
    const platform = String(body.platform || "Facebook Reels");
    const duration = String(body.duration || "30 detik");

    if (!topic) return NextResponse.json({ error: "Tema konten wajib diisi." }, { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY belum dipasang. Tambahkan API key di Environment Variables hosting, lalu coba lagi." }, { status: 503 });

    const prompt = [
      "Buat paket produksi konten video pendek berbahasa Indonesia.",
      "Tema: " + topic,
      "Gaya: " + style,
      "Platform: " + platform,
      "Durasi target: " + duration,
      "Buat tepat 3 konsep video berbeda dari satu tema.",
      "Kembalikan JSON valid saja dengan bentuk: { \"videos\": [ { \"title\": string, \"hook\": string, \"narration\": string, \"scenes\": [string], \"visual_prompt\": string, \"caption\": string, \"hashtags\": [string] } ] }.",
      "Narasi harus siap dibacakan narator AI, tanpa arahan teknis di dalam teks narasi. Setiap konsep harus punya sudut pandang berbeda. Hindari klaim keuangan yang menjanjikan keuntungan pasti."
    ].join("\n");

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: prompt,
        text: { format: { type: "json_object" } }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "Permintaan AI gagal. Periksa API key dan saldo/API project.";
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const outputText = data.output?.flatMap((item: any) => item.content || []).find((part: any) => part.type === "output_text")?.text;
    if (!outputText) return NextResponse.json({ error: "AI tidak mengembalikan hasil teks." }, { status: 502 });
    return NextResponse.json(JSON.parse(outputText));
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat membuat konten. Coba lagi." }, { status: 500 });
  }
}
