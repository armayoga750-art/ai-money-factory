import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const API = "https://generativelanguage.googleapis.com/v1beta/interactions";

export async function POST(request: Request) {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "GEMINI_API_KEY belum dipasang di Vercel." }, { status: 503 });
    const body = await request.json();
    const prompt = String(body.prompt || "").trim().slice(0, 6000);
    const character = String(body.character || "Ardi").trim().slice(0, 100);
    const requestedDuration = ["15s", "30s", "45s", "60s", "90s"].includes(String(body.duration)) ? String(body.duration) : "15s";
    const duration = requestedDuration === "15s" ? "15s" : "15s";
    const aspectRatio = body.aspectRatio === "16:9" ? "16:9" : "9:16";
    if (!prompt) return NextResponse.json({ error: "Isi adegan animasi terlebih dahulu." }, { status: 400 });

    const input: any[] = [];
    if (typeof body.imageData === "string" && body.imageData.length > 0) {
      const match = body.imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) return NextResponse.json({ error: "Gambar referensi harus PNG, JPG, atau WebP." }, { status: 400 });
      if (match[2].length > 7_000_000) return NextResponse.json({ error: "Ukuran gambar terlalu besar. Maksimal sekitar 5 MB." }, { status: 413 });
      input.push({ type: "image", data: match[2], mime_type: match[1] });
    }
    input.push({
      type: "text",
      text: [
        "Create a polished animated video clip. Character identity: " + character + ".",
        "Preserve the reference character's face, proportions, hairstyle, clothing and visual identity exactly when an image is supplied.",
        "Use clear natural body mechanics, expressive facial animation, consistent character design, cinematic camera movement and coherent lighting.",
        "Scene and action: " + prompt,
        "Duration: " + duration + ". Aspect ratio: " + aspectRatio + ".",
        "Do not add captions, logos, watermarks or extra characters unless requested."
      ].join("\n")
    });

    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        model: process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.2-flash",
        background: true,
        input,
        response_format: [{
          type: "video",
          delivery: "inline",
          aspect_ratio: aspectRatio,
          resolution: "720p",
          duration
        }]
      })
    });
    const raw = await response.text();
    let data: any;
    try { data = JSON.parse(raw); } catch { return NextResponse.json({ error: "Respons Google tidak dapat dibaca." }, { status: 502 }); }
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Google gagal memulai pembuatan video." }, { status: response.status });
    if (!data.id) return NextResponse.json({ error: "Google tidak mengembalikan ID proses video." }, { status: 502 });
    return NextResponse.json({ id: data.id, status: data.status || "in_progress", model: data.model || process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.2-flash" });
  } catch {
    return NextResponse.json({ error: "Gagal memulai proses animasi." }, { status: 500 });
  }
}
