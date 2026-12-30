"use client";

import { useState } from "react";

type Video = { title:string; hook:string; narration:string; scenes:string[]; visual_prompt:string; caption:string; hashtags:string[] };

export default function Home() {
  const [topic,setTopic] = useState("");
  const [style,setStyle] = useState("Campuran edukasi, humor, motivasi, dan keuangan");
  const [platform,setPlatform] = useState("Facebook Reels");
  const [duration,setDuration] = useState("30 detik");
  const [videos,setVideos] = useState<Video[]>([]);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");

  async function generate() {
    setLoading(true); setError(""); setVideos([]);
    try {
      const res = await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic,style,platform,duration})});
      const data = await res.json();
      if(!res.ok) throw new Error(data.error || "Gagal membuat konten.");
      if(!Array.isArray(data.videos)) throw new Error("Format hasil AI tidak sesuai.");
      setVideos(data.videos);
    } catch(e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }

  async function copy(text:string) {
    try { await navigator.clipboard.writeText(text); } catch { setError("Tidak bisa menyalin otomatis. Silakan salin teks secara manual."); }
  }

  return <main className="shell">
    <header className="top"><div className="brand">✦ AI <span>MONEY FACTORY</span></div><div className="pill">CONTENT STUDIO · BETA</div></header>
    <section className="hero"><div className="eyebrow">Ide jadi konten</div><h1>Bangun konten.<br/><span style={{color:"#f5bd4f"}}>Bangun peluang.</span></h1><p>Ubah satu tema menjadi tiga konsep video pendek lengkap dengan hook, narasi, adegan, prompt visual, caption, dan hashtag. Kamu tetap meninjau hasil sebelum dipublikasikan.</p></section>
    <section className="panel"><h2>✦ Buat paket konten</h2><div className="formgrid">
      <div className="field full"><label>Tema atau materi video</label><textarea value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Contoh: 5 kebiasaan kecil untuk mulai mengatur uang..." /></div>
      <div className="field"><label>Gaya konten</label><select value={style} onChange={e=>setStyle(e.target.value)}><option>Campuran edukasi, humor, motivasi, dan keuangan</option><option>Edukasi dan pengetahuan</option><option>Humor dan komedi ringan</option><option>Motivasi dan pengembangan diri</option><option>Keuangan dan literasi finansial</option></select></div>
      <div className="field"><label>Platform</label><select value={platform} onChange={e=>setPlatform(e.target.value)}><option>Facebook Reels</option><option>TikTok</option><option>YouTube Shorts</option><option>Instagram Reels</option></select></div>
      <div className="field"><label>Durasi</label><select value={duration} onChange={e=>setDuration(e.target.value)}><option>30 detik</option><option>45 detik</option><option>60 detik</option></select></div>
    </div><button className="primary" disabled={loading || !topic.trim()} onClick={generate}>{loading?"Sedang membuat 3 konsep...":"Buat 3 konsep video dengan AI →"}</button><p className="hint">Memerlukan OpenAI API key yang dipasang sebagai environment variable di hosting. API key tidak dimasukkan ke browser.</p>{error && <div className="error">{error}</div>}</section>
    {videos.length>0 && <><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,margin:"28px 0 14px"}}><h2 style={{margin:0}}>Hasil produksi</h2><div className="pill">3 konsep · Siap ditinjau</div></div><section className="results">{videos.map((v,i)=><article className="video" key={i}><div className="eyebrow">Konsep {i+1}</div><h3>{v.title}</h3><h4>Hook pembuka</h4><p>{v.hook}</p><h4>Narasi</h4><p>{v.narration}</p><button className="copy" onClick={()=>copy(v.narration)}>Salin narasi</button><h4>Arahan adegan</h4><ul>{v.scenes?.map((s,j)=><li key={j}>{s}</li>)}</ul><h4>Prompt visual AI</h4><p>{v.visual_prompt}</p><button className="copy" onClick={()=>copy(v.visual_prompt)}>Salin prompt</button><h4>Caption</h4><p>{v.caption}</p><h4>Hashtag</h4><p>{v.hashtags?.join(" ")}</p><button className="copy" onClick={()=>copy(v.caption+"\n\n"+(v.hashtags||[]).join(" "))}>Salin caption + hashtag</button><div className="approval">◉ Menunggu persetujuan kamu sebelum upload</div></article>)}</section></>}
    <footer className="foot">AI Money Factory · Versi awal · Hasil AI wajib diperiksa sebelum dipublikasikan.</footer>
  </main>;
}
