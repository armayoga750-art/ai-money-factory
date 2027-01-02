import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

function promptFor(name: string, style: string, prompt: string, hasReference: boolean) {
  return [
    "Create one clean, high-quality character reference image for an animation production.",
    "Character name: " + name + ".",
    "Visual style: " + style + ".",
    "Character brief: " + prompt + ".",
    "Show the full character clearly, centered, with a simple uncluttered background, consistent anatomy, readable face, hands and clothing. No text, watermark, collage, or multiple views.",
    hasReference ? "Use the uploaded reference image as the identity source. Preserve recognizable face, proportions, hairstyle, clothing and distinguishing details; do not redesign the identity." : ""
  ].filter(Boolean).join("\n");
}

async function openAiFallback(apiKey: string, prompt: string, imageData?: string) {
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";
  let response: Response;
  if (imageData) {
    const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) throw new Error("Gambar referensi harus PNG, JPG, atau WebP.");
    const bytes = Buffer.from(match[2], "base64");
    const form = new FormData();
    form.append("model", model);
    form.append("prompt", prompt);
    form.append("size", "1024x1024");
    form.append("image", new Blob([bytes], { type: match[1] }), "reference." + (match[1].split("/")[1] === "jpeg" ? "jpg" : match[1].split("/")[1]));
    response = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: "Bearer " + apiKey }, body: form });
  } else {
    response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({ model, prompt, size: "1024x1024", n: 1 })
    });
  }
  const raw = await response.text();
  let data: any;
  try { data = JSON.parse(raw); } catch { throw new Error("OpenAI mengirim balasan yang tidak terbaca."); }
  if (!response.ok) throw new Error(data?.error?.message || "OpenAI gagal membuat gambar.");
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error("OpenAI tidak mengembalikan data gambar.");
  return { imageData: "data:image/png;base64," + b64, mimeType: "image/png", model, provider: "openai" };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = String(body.prompt || "").trim().slice(0, 4000);
    const name = String(body.name || "Karakter").trim().slice(0, 80);
    const style = String(body.style || "3D kartun sinematik").slice(0, 150);
    if (!prompt) return NextResponse.json({ error: "Jelaskan karakter yang ingin dibuat." }, { status: 400 });

    let imageData: string | undefined;
    if (typeof body.imageData === "string" && body.imageData.length > 0) {
      const match = body.imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) return NextResponse.json({ error: "Gambar harus PNG, JPG, atau WebP." }, { status: 400 });
      if (match[2].length > 7_000_000) return NextResponse.json({ error: "Gambar maksimal 5 MB." }, { status: 413 });
      imageData = body.imageData;
    }
    const fullPrompt = promptFor(name, style, prompt, Boolean(imageData));
    const geminiKey = process.env.GEMINI_API_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;
    let geminiError = "";

    if (geminiKey) {
      try {
        const input: any[] = [{ type: "text", text: fullPrompt }];
        if (imageData) {
          const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)!;
          input.push({ type: "image", mime_type: match[1], data: match[2] });
        }
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({ model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image", input, response_format: { type: "image", mime_type: "image/png", aspect_ratio: "3:4", image_size: "1K" } })
        });
        const raw = await response.text();
        let data: any;
        try { data = JSON.parse(raw); } catch { throw new Error("Respons Google tidak dapat dibaca."); }
        if (response.ok) {
          const generated = data?.output_image || data?.steps?.flatMap((s: any) => s?.content || []).find((c: any) => c?.type === "image" && c?.data);
          if (generated?.data) return NextResponse.json({ imageData: "data:" + (generated.mime_type || "image/png") + ";base64," + generated.data, mimeType: generated.mime_type || "image/png", model: data.model || "gemini-3.1-flash-image", provider: "gemini" });
          geminiError = "Google tidak mengembalikan gambar.";
        } else {
          geminiError = data?.error?.message || "Google gagal membuat gambar.";
        }
      } catch (error) {
        geminiError = error instanceof Error ? error.message : "Gemini gagal.";
      }
    } else {
      geminiError = "GEMINI_API_KEY belum dipasang.";
    }

    if (openAiKey) {
      try {
        const fallback = await openAiFallback(openAiKey, fullPrompt, imageData);
        return NextResponse.json({ ...fallback, fallback_used: true, fallback_reason: geminiError.slice(0, 240) });
      } catch (error) {
        const detail = error instanceof Error ? error.message : "OpenAI gagal.";
        return NextResponse.json({ error: "Gemini gagal: " + geminiError.slice(0, 180) + " | Cadangan OpenAI gagal: " + detail.slice(0, 180) }, { status: 502 });
      }
    }
    return NextResponse.json({
      error: "Gemini sedang terkena limit atau gagal. " + geminiError.slice(0, 220) + " Tambahkan OPENAI_API_KEY di Vercel untuk mengaktifkan AI gambar cadangan otomatis."
    }, { status: 503 });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat membuat gambar karakter." }, { status: 500 });
  }
}
