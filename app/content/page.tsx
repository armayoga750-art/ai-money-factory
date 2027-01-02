"use client";

import { useEffect, useMemo, useState } from "react";

type Video = {
  id: string; title: string; theme: string; hook: string; narration: string;
  dialogue?: string; scenes: string[]; visual_prompt: string; caption: string;
  hashtags: string[]; cta?: string; status: "Draft" | "Siap diedit" | "Sedang diedit" | "Selesai";
  approval: "Menunggu" | "Disetujui" | "Revisi"; createdAt: string;
};

const STORAGE_KEY = "ai-money-factory-v2";
const asText = (value: unknown) => typeof value === "string" ? value : "";
const safeArray = (value: unknown) => Array.isArray(value) ? value.map(String) : [];

export default function Home() {
  const [topic, setTopic] = useState("");
  const [source, setSource] = useState("");
  const [notes, setNotes] = useState("");
  const [style, setStyle] = useState("Campuran animasi dan footage realistis");
  const [platform, setPlatform] = useState("Facebook Reels");
  const [duration, setDuration] = useState("30 detik");
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [renderingId, setRenderingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"buat" | "antrean">("buat");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setVideos(JSON.parse(raw));
    } catch { /* abaikan data lokal yang rusak */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  }, [videos, ready]);

  const counts = useMemo(() => ({
    total: videos.length,
    waiting: videos.filter(v => v.approval === "Menunggu").length,
    approved: videos.filter(v => v.approval === "Disetujui").length
  }), [videos]);

  async function generate() {
    if (!topic.trim() && !notes.trim()) { setError("Isi topik atau ringkasan materi terlebih dahulu."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, source, notes, style, platform, duration })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat konten.");
      if (!Array.isArray(data.videos) || data.videos.length !== 3) throw new Error("AI belum menghasilkan tepat 3 video. Coba lagi.");
      const created: Video[] = data.videos.map((v: any, i: number) => ({
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + i),
        title: asText(v.title) || "Konsep video " + (i + 1),
        theme: asText(v.theme) || ["Edukasi", "Humor", "Motivasi/Keuangan"][i],
        hook: asText(v.hook), narration: asText(v.narration),
        dialogue: asText(v.dialogue), scenes: safeArray(v.scenes),
        visual_prompt: asText(v.visual_prompt), caption: asText(v.caption),
        hashtags: safeArray(v.hashtags), cta: asText(v.cta),
        status: "Draft", approval: "Menunggu", createdAt: new Date().toISOString()
      }));
      setVideos(old => [...created, ...old]);
      setTab("antrean");
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }

  function update(id: string, patch: Partial<Video>) {
    setVideos(old => old.map(v => v.id === id ? { ...v, ...patch } : v));
  }
  function copy(text: string) {
    navigator.clipboard.writeText(text).then(() => alert("Berhasil disalin.")).catch(() => alert("Clipboard tidak tersedia. Salin teks secara manual."));
  }
  function exportData() {
    const blob = new Blob([JSON.stringify(videos, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "ai-money-factory-backup.json"; a.click(); URL.revokeObjectURL(url);
  }
  function importData(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error();
        setVideos(parsed); alert("Backup berhasil dipulihkan.");
      } catch { alert("File backup tidak valid."); }
    };
    reader.readAsText(file);
  }
  async function createAnimation(v: Video) {
    if (typeof MediaRecorder === "undefined") {
      alert("Browser ini belum mendukung pembuatan video. Coba Chrome versi terbaru.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 720; canvas.height = 1280;
    const ctx = canvas.getContext("2d");
    if (!ctx) { alert("Canvas tidak tersedia di browser ini."); return; }
    const scenes = (v.scenes.length ? v.scenes : [v.hook, v.narration]).filter(Boolean).slice(0, 6);
    const slides = scenes.length ? scenes : [v.title];
    const duration = 3500;
    const total = slides.length * duration;
    const stream = canvas.captureStream(24);
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(t => MediaRecorder.isTypeSupported(t));
    if (!mime) { alert("Format rekaman video tidak didukung browser ini."); return; }
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = v.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 45) + "-animasi.webm";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      stream.getTracks().forEach(t => t.stop());
      setRenderingId(null);
      alert("Video animasi selesai dibuat dan diunduh. Format WebM, tanpa suara.");
    };
    setRenderingId(v.id);
    recorder.start();
    const start = performance.now();
    const wrap = (text: string, max: number) => {
      const words = text.split(/\s+/); const lines: string[] = []; let line = "";
      for (const word of words) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > max && line) { lines.push(line); line = word; } else line = test;
      }
      if (line) lines.push(line);
      return lines.slice(0, 5);
    };
    const draw = (now: number) => {
      const elapsed = now - start;
      const index = Math.min(slides.length - 1, Math.floor(elapsed / duration));
      const progress = (elapsed % duration) / duration;
      const scene = slides[index];
      const gradient = ctx.createLinearGradient(0, 0, 720, 1280);
      gradient.addColorStop(0, "#111a32"); gradient.addColorStop(1, "#382a19");
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 720, 1280);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#f5bd4f";
      ctx.beginPath(); ctx.arc(590 - progress * 110, 240, 150 + progress * 35, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(90 + progress * 100, 1050, 100, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f5bd4f"; ctx.font = "bold 25px Arial"; ctx.fillText("AI MONEY FACTORY", 54, 90);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 44px Arial";
      wrap(v.title, 610).forEach((line, i) => ctx.fillText(line, 54, 210 + i * 54));
      ctx.fillStyle = "#f5bd4f"; ctx.font = "bold 24px Arial";
      ctx.fillText("ADEGAN " + (index + 1) + " / " + slides.length, 54, 470);
      ctx.fillStyle = "#f5f5f5"; ctx.font = "32px Arial";
      wrap(scene, 600).forEach((line, i) => ctx.fillText(line, 54, 550 + i * 48));
      ctx.fillStyle = "#d5d9e5"; ctx.font = "22px Arial";
      const subtitle = v.narration.split(/(?<=[.!?])\s+/).filter(Boolean);
      const current = subtitle[Math.min(subtitle.length - 1, Math.floor(elapsed / total * subtitle.length))] || v.hook;
      wrap(current, 600).forEach((line, i) => ctx.fillText(line, 54, 1000 + i * 34));
      ctx.fillStyle = "#f5bd4f"; ctx.fillRect(54, 1185, 612 * (elapsed / total), 8);
      if (elapsed < total) requestAnimationFrame(draw); else recorder.stop();
    };
    requestAnimationFrame(draw);
  }

  function packageText(v: Video) {
    return [v.title, "HOOK: " + v.hook, "NARASI:\n" + v.narration, "DIALOG: " + (v.dialogue || "-"),
      "ADEGAN:\n" + v.scenes.map((s, i) => (i + 1) + ". " + s).join("\n"),
      "PROMPT VISUAL:\n" + v.visual_prompt, "CAPTION:\n" + v.caption,
      "HASHTAG: " + v.hashtags.join(" "), "CTA: " + (v.cta || "-")].join("\n\n");
  }

  return <main className="shell">
    <header className="top"><div className="brand">✦ AI <span>MONEY FACTORY</span></div><nav style={{display:"flex",gap:10,flexWrap:"wrap"}}><a href="/studio" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:700}}>Creative Studio</a><a href="/" style={{color:"#f5bd4f"}}>Dashboard</a><a href="/brain" style={{color:"#f5bd4f"}}>Super Brain</a><a href="/motion" style={{color:"#f5bd4f"}}>Motion</a></nav><div className="pill">CONTENT STUDIO</div></header>
    <section className="hero"><div className="eyebrow">AI CONTENT WORKSPACE</div><h1>Satu materi.<br/><span style={{color:"#f5bd4f"}}>Tiga peluang konten.</span></h1><p>Produksi konsep video pendek dengan AI, simpan antrean di perangkat, edit hasil, lalu setujui sendiri sebelum dipublikasikan.</p></section>
    <div className="tabs"><button className={tab==="buat"?"tab active":"tab"} onClick={()=>setTab("buat")}>＋ Buat konten</button><button className={tab==="antrean"?"tab active":"tab"} onClick={()=>setTab("antrean")}>▤ Antrean ({counts.total})</button></div>
    {tab==="buat" ? <section className="panel">
      <h2>✦ Sumber materi</h2>
      <div className="formgrid">
        <div className="field full"><label>Topik utama</label><input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Contoh: Cara keluar dari kebiasaan boros" /></div>
        <div className="field full"><label>Link sumber (opsional)</label><input value={source} onChange={e=>setSource(e.target.value)} placeholder="https://..." /></div>
        <div className="field full"><label>Ringkasan / transkrip materi</label><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Tempel isi materi atau poin penting di sini. Aplikasi belum otomatis mengambil isi link." /></div>
        <div className="field"><label>Gaya visual</label><select value={style} onChange={e=>setStyle(e.target.value)}><option>Campuran animasi dan footage realistis</option><option>Animasi 3D lucu</option><option>Footage realistis</option><option>Motion graphic edukasi</option></select></div>
        <div className="field"><label>Platform</label><select value={platform} onChange={e=>setPlatform(e.target.value)}><option>Facebook Reels</option><option>TikTok</option><option>YouTube Shorts</option><option>Instagram Reels</option></select></div>
        <div className="field"><label>Durasi target</label><select value={duration} onChange={e=>setDuration(e.target.value)}><option>30 detik</option><option>45 detik</option><option>60 detik</option></select></div>
      </div>
      <button className="primary" disabled={loading} onClick={generate}>{loading ? "AI sedang membuat 3 video..." : "Buat 3 paket video dengan AI →"}</button>
      {error && <div className="error">{error}</div>}
      <p className="hint">Butuh API key AI di pengaturan hosting. Jangan pernah memasukkan API key ke kolom materi.</p>
    </section> : <section className="panel">
      <div className="queuehead"><div><h2>Antrean produksi</h2><p className="hint">{counts.total} video · {counts.waiting} menunggu persetujuan · {counts.approved} disetujui</p></div><div className="tools"><button className="copy" onClick={exportData}>Ekspor backup</button><label className="copy upload">Impor backup<input type="file" accept="application/json" hidden onChange={e=>importData(e.target.files?.[0])}/></label></div></div>
      {videos.length===0 && <p className="hint">Belum ada video. Buat paket pertama dari tab Buat konten.</p>}
      {videos.map(v=><article className="video" key={v.id}>
        <div className="eyebrow">{v.theme} · {new Date(v.createdAt).toLocaleString("id-ID")}</div>
        <h3>{v.title}</h3>
        <label>Hook</label><textarea value={v.hook} onChange={e=>update(v.id,{hook:e.target.value})}/>
        <label>Narasi (siap dibacakan)</label><textarea value={v.narration} onChange={e=>update(v.id,{narration:e.target.value})}/>
        <label>Arahan adegan</label><textarea value={v.scenes.join("\n")} onChange={e=>update(v.id,{scenes:e.target.value.split("\n")})}/>
        <label>Prompt visual AI</label><textarea value={v.visual_prompt} onChange={e=>update(v.id,{visual_prompt:e.target.value})}/>
        <label>Caption</label><textarea value={v.caption} onChange={e=>update(v.id,{caption:e.target.value})}/>
        <label>Hashtag</label><input value={v.hashtags.join(" ")} onChange={e=>update(v.id,{hashtags:e.target.value.split(/\s+/).filter(Boolean)})}/>
        <div className="formgrid">
          <div className="field"><label>Status produksi</label><select value={v.status} onChange={e=>update(v.id,{status:e.target.value as Video["status"]})}><option>Draft</option><option>Siap diedit</option><option>Sedang diedit</option><option>Selesai</option></select></div>
          <div className="field"><label>Persetujuan</label><select value={v.approval} onChange={e=>update(v.id,{approval:e.target.value as Video["approval"]})}><option>Menunggu</option><option>Disetujui</option><option>Revisi</option></select></div>
        </div>
        <div className="actions"><button className="copy" onClick={()=>copy(packageText(v))}>Salin seluruh paket</button>{v.approval==="Disetujui" && <button className="copy" disabled={renderingId!==null} onClick={()=>createAnimation(v)}>{renderingId===v.id?"Sedang membuat video...":"🎬 Buat animasi gratis"}</button>}<button className="copy delete" onClick={()=>{if(confirm("Hapus video ini?"))setVideos(old=>old.filter(x=>x.id!==v.id));}}>Hapus</button></div>
        <div className="approval">{v.approval==="Disetujui"?"✓ Disetujui oleh Anda":v.approval==="Revisi"?"↻ Perlu revisi":"◉ Menunggu persetujuan Anda"}</div>
      </article>)}
    </section>}
    <footer className="foot">AI Money Factory · Data antrean tersimpan di browser perangkat ini. Ekspor backup secara berkala. Persetujuan internal tidak otomatis mengunggah video. Animasi gratis dibuat di browser sebagai WebM tanpa suara.</footer>
  </main>;
}
