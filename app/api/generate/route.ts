import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = String(body.topic || "").trim();
    const source = String(body.source || "").trim();
    const notes = String(body.notes || "").trim();
    const style = String(body.style || "Campuran animasi dan footage");
    const platform = String(body.platform || "Facebook Reels");
    const duration = String(body.duration || "30 detik");
    if (!topic && !notes) return NextResponse.json({ error: "Isi topik atau ringkasan materi." }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
    const useGemini = Boolean(process.env.GEMINI_API_KEY);
    const useGroq = !useGemini && Boolean(process.env.GROQ_API_KEY);
    if (!apiKey) return NextResponse.json({ error: "Pasang GEMINI_API_KEY di Environment Variables hosting." }, { status: 503 });

    const prompt = [
      "Anda adalah produser konten video pendek profesional berbahasa Indonesia.",
      "Buat TEPAT 3 paket video yang berbeda dari materi yang diberikan.",
      "Topik: " + (topic || "-"),
      "URL referensi: " + (source || "-"),
      "Catatan atau ringkasan materi: " + (notes || "-"),
      "Gaya visual: " + style, "Platform: " + platform, "Durasi target: " + duration,
      "Sudut paket: pertama edukasi, kedua humor yang relevan, ketiga motivasi atau keuangan.",
      "Setiap video wajib punya theme, title, hook, narration, dialogue, scenes (array string berisi arahan adegan, visual, kamera, durasi), visual_prompt, caption, hashtags (array), cta.",
      "Narasi harus siap dibacakan AI, jangan masukkan arahan kamera ke dalam narasi.",
      "Jangan mengaku sudah membaca URL karena URL hanya referensi. Gunakan hanya ringkasan yang disediakan; jika informasi tidak cukup, tulis catatan verifikasi.",
      "Jangan menjanjikan hasil uang, keuntungan investasi, atau monetisasi pasti. Hindari menyalin kalimat panjang dari sumber.",
      "Kembalikan JSON valid saja: { \"videos\": [ { \"theme\": \"Edukasi\", \"title\": \"...\", \"hook\": \"...\", \"narration\": \"...\", \"dialogue\": \"...\", \"scenes\": [\"...\"], \"visual_prompt\": \"...\", \"caption\": \"...\", \"hashtags\": [\"#...\"], \"cta\": \"...\" } ] }"
    ].join("\n");

    const endpoint = useGemini
      ? `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || "gemini-2.5-flash"}:generateContent?key=${apiKey}`
      : useGroq
        ? "https://api.groq.com/openai/v1/chat/completions"
        : "https://api.openai.com/v1/responses";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: useGemini ? { "Content-Type": "application/json" } : { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: useGemini
        ? JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.7 } })
        : useGroq
          ? JSON.stringify({ model: process.env.GROQ_MODEL || "openai/gpt-oss-20b", messages: [{ role: "user", content: prompt }], response_format: { type: "json_object" }, temperature: 0.7 })
          : JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", input: prompt, text: { format: { type: "json_object" } } })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "Permintaan AI gagal. Periksa API key dan billing.";
      return NextResponse.json({ error: message }, { status: response.status });
    }
    const outputText = useGemini
      ? data.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("")
      : useGroq
        ? data.choices?.[0]?.message?.content
        : data.output?.flatMap((item: any) => item.content || []).find((part: any) => part.type === "output_text")?.text;
    if (!outputText) return NextResponse.json({ error: "AI tidak mengembalikan hasil teks." }, { status: 502 });
    const parsed = JSON.parse(outputText);
    if (!Array.isArray(parsed.videos) || parsed.videos.length !== 3) return NextResponse.json({ error: "Hasil AI tidak berisi tepat 3 video. Coba lagi." }, { status: 502 });
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat membuat konten. Coba lagi." }, { status: 500 });
  }
}
