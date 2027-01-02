import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const VOICES = new Set(["Kore","Puck","Charon","Aoede","Leda","Orus","Zephyr","Fenrir","Sadachbia","Algenib","Achernar","Gacrux"]);

export async function POST(request: Request) {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "GEMINI_API_KEY belum dipasang di Vercel Production." }, { status: 503 });
    const body = await request.json();
    const text = String(body.text || "").trim();
    const style = String(body.style || "Narasi Indonesia yang jelas, hangat, natural, dan ekspresif.").slice(0, 500);
    const voice = VOICES.has(String(body.voice)) ? String(body.voice) : "Kore";
    if (!text) return NextResponse.json({ error: "Masukkan teks yang ingin dijadikan audio." }, { status: 400 });
    if (text.length > 8000) return NextResponse.json({ error: "Teks maksimal 8.000 karakter. Pecah naskah panjang menjadi beberapa bagian." }, { status: 400 });

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text, speechMetadata: { style } }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          responseFormat: [{ audio: { mimeType: "AUDIO_WAV", sampleRate: 24000 } }],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
        }
      })
    });
    const raw = await response.text();
    let data: any;
    try { data = JSON.parse(raw); } catch { return NextResponse.json({ error: "Respons Google tidak dapat dibaca." }, { status: 502 }); }
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Google gagal membuat audio. Periksa akses model dan kuota API." }, { status: response.status });
    const part = data?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data);
    if (!part?.inlineData?.data) return NextResponse.json({ error: "Google tidak mengembalikan file audio." }, { status: 502 });
    return NextResponse.json({ audioData: part.inlineData.data, mimeType: part.inlineData.mimeType || "audio/wav", voice, model: "gemini-3.8-flash-tts" });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat membuat audio." }, { status: 500 });
  }
}
