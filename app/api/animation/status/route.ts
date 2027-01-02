import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "GEMINI_API_KEY belum dipasang di Vercel." }, { status: 503 });
    const id = new URL(request.url).searchParams.get("id") || "";
    if (!/^[-A-Za-z0-9_:.]+$/.test(id) || id.length > 200) return NextResponse.json({ error: "ID proses tidak valid." }, { status: 400 });

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions/" + encodeURIComponent(id), {
      headers: { "x-goog-api-key": key },
      cache: "no-store"
    });
    const raw = await response.text();
    let data: any;
    try { data = JSON.parse(raw); } catch { return NextResponse.json({ error: "Respons status Google tidak dapat dibaca." }, { status: 502 }); }
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || "Gagal memeriksa status video." }, { status: response.status });

    const video = (data.steps || [])
      .filter((step: any) => step.type === "model_output")
      .flatMap((step: any) => step.content || [])
      .find((item: any) => item.type === "video");
    if (data.status === "completed" && video?.data) {
      return NextResponse.json({ status: "completed", mimeType: video.mime_type || "video/mp4", videoData: video.data });
    }
    if (data.status === "failed" || data.status === "cancelled") {
      return NextResponse.json({ status: data.status, error: "Google tidak berhasil membuat video. Coba ubah prompt atau gambar referensi." });
    }
    return NextResponse.json({ status: data.status || "in_progress" });
  } catch {
    return NextResponse.json({ error: "Gagal memeriksa proses animasi." }, { status: 500 });
  }
}
