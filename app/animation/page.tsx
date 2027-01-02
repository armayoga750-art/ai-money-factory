"use client";

import { useEffect, useRef, useState } from "react";

export default function AnimationStudio() {
  const [character, setCharacter] = useState("Ardi");
  const [prompt, setPrompt] = useState("Ardi berjalan mendekati kamera, tersenyum, melambaikan tangan, lalu berbicara dengan ekspresi wajah dan gerakan tangan yang alami. Latar desa Indonesia bergaya 3D kartun sinematik.");
  const [duration, setDuration] = useState("15s");
  const [ratio, setRatio] = useState("9:16");
  const [imageData, setImageData] = useState("");
  const [imageName, setImageName] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [model, setModel] = useState("gemini-omni-1.2-flash");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const savedImage = sessionStorage.getItem("amf-character-reference");
    const savedName = sessionStorage.getItem("amf-character-name");
    const savedTheme = sessionStorage.getItem("amf-creative-theme");
    if (savedImage) { setImageData(savedImage); setImageName("Karakter dari Creative Studio"); }
    if (savedName) setCharacter(savedName);
    if (savedTheme) setPrompt(current => current + "\nGaya visual yang dipilih: " + savedTheme + ".");
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  function onImage(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { setError("Pilih gambar PNG, JPG, atau WebP."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Ukuran gambar maksimal 5 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => { setImageData(String(reader.result || "")); setImageName(file.name); setError(""); };
    reader.readAsDataURL(file);
  }

  async function generate() {
    setBusy(true); setError(""); setStatus("Mengirim permintaan ke Google AI…"); setVideoUrl("");
    try {
      const start = await fetch("/api/animation/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character, prompt, duration, aspectRatio: ratio, imageData })
      });
      const job = await start.json();
      if (!start.ok) throw new Error(job.error || "Tidak dapat memulai pembuatan video.");
      setModel(job.model || model);
      setStatus("Google sedang membuat animasi. Proses dapat memerlukan beberapa menit…");
      await poll(job.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      setBusy(false); setStatus("");
    }
  }

  async function poll(id: string) {
    const check = async (): Promise<void> => {
      const response = await fetch("/api/animation/status?id=" + encodeURIComponent(id), { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memeriksa status.");
      if (data.status === "completed" && data.videoData) {
        const bytes = Uint8Array.from(atob(data.videoData), c => c.charCodeAt(0));
        const blob = new Blob([bytes], { type: data.mimeType || "video/mp4" });
        setVideoUrl(URL.createObjectURL(blob)); setStatus("Animasi selesai."); setBusy(false); return;
      }
      if (data.status === "failed" || data.status === "cancelled") throw new Error(data.error || "Pembuatan video gagal.");
      setStatus("Google sedang merender animasi… (" + (data.status || "diproses") + ")");
      timer.current = setTimeout(() => { check().catch(e => { setError(e instanceof Error ? e.message : "Gagal memeriksa video."); setBusy(false); setStatus(""); }); }, 10000);
    };
    await check();
  }

  return <main style={{ minHeight: "100vh", background: "#0b1020", color: "#f5f6fb", fontFamily: "Arial,sans-serif", padding: "22px 15px 60px" }}>
    <div style={{ maxWidth: 850, margin: "auto" }}>
      <nav style={{display:"flex",gap:12,flexWrap:"wrap"}}><a href="/" style={{color:"#f5bd4f"}}>← Dashboard</a><a href="/studio" style={{color:"#f5bd4f"}}>Creative Studio</a><a href="/brain" style={{color:"#f5bd4f"}}>Super Brain</a><a href="/content" style={{color:"#f5bd4f"}}>Content</a><a href="/motion" style={{color:"#f5bd4f"}}>Motion</a><a href="/youtube-create" style={{color:"#f5bd4f"}}>YouTube Create</a></nav>
      <p style={{ color: "#f5bd4f", fontSize: 12, letterSpacing: 2, fontWeight: 700, marginTop: 28 }}>AI MONEY FACTORY · GOOGLE VIDEO AI</p>
      <h1 style={{ fontSize: "clamp(30px,6vw,44px)", margin: "8px 0" }}>Buat Animasi Langsung</h1>
      <p style={{ color: "#aab4cc", lineHeight: 1.6 }}>Buat klip video dari deskripsi adegan dan gambar karakter menggunakan model video Google.</p>
      <section style={panel}>
        <label style={label}>Nama karakter</label>
        <input style={field} value={character} onChange={e => setCharacter(e.target.value)} />
        <label style={label}>Deskripsi adegan dan gerakan</label>
        <textarea style={{ ...field, minHeight: 150 }} value={prompt} onChange={e => setPrompt(e.target.value)} />
        <label style={label}>Gambar referensi karakter (opsional, disarankan untuk Ardi)</label>
        <input style={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={e => onImage(e.target.files?.[0])} />
        {imageName && <p style={{ color: "#b9c3d8", fontSize: 12 }}>Referensi: {imageName} <button onClick={() => { setImageData(""); setImageName(""); }} style={smallButton}>Hapus</button></p>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div><label style={label}>Durasi</label><select style={field} value={duration} onChange={e => setDuration(e.target.value)}><option value="6s">6 detik</option><option value="8s">8 detik</option><option value="10s">10 detik</option><option value="15s">15 detik</option></select></div>
          <div><label style={label}>Format</label><select style={field} value={ratio} onChange={e => setRatio(e.target.value)}><option value="9:16">Vertikal 9:16 (TikTok/Reels)</option><option value="16:9">Horizontal 16:9</option></select></div>
        </div>
      </section>
      <button disabled={busy || !prompt.trim()} onClick={generate} style={primary}>{busy ? "Sedang membuat…" : "▶ Buat animasi sekarang"}</button>
      {status && <p style={{ color: "#f5bd4f", lineHeight: 1.5 }}>{status}</p>}
      {error && <p style={{ color: "#ff9b9b", lineHeight: 1.5 }}>{error}</p>}
      {videoUrl && <section style={panel}><h2 style={{ fontSize: 19 }}>Hasil animasi</h2><video controls playsInline src={videoUrl} style={{ width: "100%", borderRadius: 12, background: "#000" }} /><a href={videoUrl} download="animasi-ai-money-factory.mp4" style={{ ...primary, display: "block", textAlign: "center", textDecoration: "none", marginTop: 12 }}>Unduh video MP4</a></section>}
      <p style={{ color: "#8792aa", fontSize: 12, lineHeight: 1.6, marginTop: 18 }}>Model: {model}. Pembuatan video memakai kuota/kredit Google dan dapat dikenakan biaya. Gambar referensi membantu mengarahkan karakter, tetapi hasil tidak dijamin identik 100%.</p>
      <p><a href="/youtube-create" style={{ display: "block", marginTop: 14, padding: 14, borderRadius: 11, background: "#202b43", color: "#f5bd4f", textAlign: "center", fontWeight: 800, textDecoration: "none" }}>Lanjut edit & siapkan upload di YouTube Create →</a>\n      <a href="https://flow.google/" target="_blank" rel="noreferrer" style={{ color: "#aab4cc" }}>Buka Google Flow resmi ↗</a></p>
    </div>
  </main>;
}

const panel: React.CSSProperties = { background: "#141c31", border: "1px solid #27324b", borderRadius: 15, padding: 18, marginTop: 16 };
const label: React.CSSProperties = { display: "block", fontSize: 13, color: "#b9c3d8", margin: "12px 0 6px" };
const field: React.CSSProperties = { boxSizing: "border-box", width: "100%", padding: 12, borderRadius: 9, border: "1px solid #35415c", background: "#0d1426", color: "#fff", fontSize: 14 };
const primary: React.CSSProperties = { width: "100%", padding: 16, border: 0, borderRadius: 12, background: "#f5bd4f", color: "#211707", fontWeight: 800, fontSize: 15, cursor: "pointer" };
const smallButton: React.CSSProperties = { marginLeft: 8, padding: "5px 8px", borderRadius: 6, border: "1px solid #52617e", background: "#202b43", color: "#fff" };
