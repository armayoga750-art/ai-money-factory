import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "GEMINI_API_KEY belum dipasang di Vercel Production." }, { status: 503 });
    const body = await request.json();
    const prompt = String(body.prompt || "").trim().slice(0, 4000);
    const name = String(body.name || "Karakter").trim().slice(0, 80);
    const style = String(body.style || "3D kartun sinematik").slice(0, 150);
    if (!prompt) return NextResponse.json({ error: "Jelaskan karakter yang ingin dibuat." }, { status: 400 });

    const input: any[] = [{ type: "text", text: [
      "Create one clean, high-quality character reference image for an animation production.",
      "Character name: " + name + ".",
      "Visual style: " + style + ".",
      "Character brief: " + prompt + ".",
      "Show the full character clearly, centered, with a simple uncluttered background, consistent anatomy, readable face, hands and clothing. No text, watermark, collage, or multiple views."
    ].join("\n") }];
    if (typeof body.imageData === "string" && body.imageData.length > 0) {
      const match = body.imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) return NextResponse.json({ error: "Gambar harus PNG, JPG, atau WebP." }, { status: 400 });
      if (match[2].length > 7_000_000) return NextResponse.json({ error: "Gambar maksimal 5 MB." }, { status: 413 });
      input.push({ type: "image", mime_type: match[1], data: match[2] });
      input[0].text += " Use the uploaded reference image as the identity source. Preserve the person's/character's recognizable face, proportions, hairstyle, clothing and distinguishing details. Do not redesign the identity; only improve clarity and prepare a clean animation reference.";
    }

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image", input, response_format: { type: "image", mime_type: "image/png", aspect_ratio: "3:4", image_size: "1K" } })
    });
    const raw = await response.text();
    let data: any;
    try { data = JSON.parse(raw); } catch { return NextResponse.json({ error: "Respons Google tidak dapat dibaca." }, { status: 502 }); }
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Google gagal membuat gambar karakter." }, { status: response.status });
    const generated = data?.output_image || data?.steps?.flatMap((s: any) => s?.content || []).find((c: any) => c?.type === "image" && c?.data);
    if (!generated?.data) return NextResponse.json({ error: "Google tidak mengembalikan gambar. Coba ubah deskripsi karakter." }, { status: 502 });
    return NextResponse.json({ imageData: "data:" + (generated.mime_type || "image/png") + ";base64," + generated.data, mimeType: generated.mime_type || "image/png", model: data.model || "gemini-3.1-flash-image" });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat membuat gambar karakter." }, { status: 500 });
  }
}
