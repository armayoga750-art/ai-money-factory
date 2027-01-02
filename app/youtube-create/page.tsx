"use client";

import { useState } from "react";

export default function YouTubeCreateStudio() {
  const [title, setTitle] = useState("Ardi dan Petualangan Seru | Animasi 3D");
  const [description, setDescription] = useState("Ikuti petualangan Ardi dalam animasi 3D yang seru dan menghibur!\n\nJangan lupa like, komentar, dan subscribe.\n\n#Ardi #Animasi3D #Shorts");
  const [tags, setTags] = useState("Ardi, animasi 3D, kartun Indonesia, Shorts");
  const [copied, setCopied] = useState("");
  const appIntent = "intent://#Intent;scheme=https;package=com.google.android.apps.youtube.producer;end";

  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setCopied(label + " berhasil disalin"); }
    catch { setCopied("Tidak dapat menyalin otomatis. Tekan lama teks lalu salin."); }
  }

  return <main style={{ minHeight: "100vh", background: "#0b1020", color: "#f5f6fb", fontFamily: "Arial,sans-serif", padding: "22px 15px 60px" }}>
    <div style={{ maxWidth: 820, margin: "auto" }}>
      <nav style={{display:"flex",gap:12,flexWrap:"wrap"}}><a href="/studio" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:700}}>Creative Studio</a><a href="/" style={{color:"#f5bd4f"}}>← Dashboard</a><a href="/brain" style={{color:"#f5bd4f"}}>Super Brain</a><a href="/content" style={{color:"#f5bd4f"}}>Content</a><a href="/motion" style={{color:"#f5bd4f"}}>Motion</a><a href="/animation" style={{color:"#f5bd4f"}}>Animasi</a></nav>
      <p style={{ color: "#f5bd4f", fontSize: 12, letterSpacing: 2, fontWeight: 700, marginTop: 28 }}>AI MONEY FACTORY · YOUTUBE CREATE</p>
      <h1 style={{ fontSize: "clamp(30px,6vw,44px)", margin: "8px 0" }}>YouTube Create Studio</h1>
      <p style={{ color: "#aab4cc", lineHeight: 1.6 }}>Siapkan video hasil animasi, metadata, lalu lanjutkan editing dan upload melalui aplikasi resmi YouTube Create di Android.</p>
      <section style={panel}>
        <h2 style={heading}>1. Siapkan video</h2>
        <ol style={{ color: "#c4cce0", lineHeight: 1.9, paddingLeft: 22 }}>
          <li>Buat animasi di menu Google Video AI.</li>
          <li>Unduh MP4 ke galeri/penyimpanan HP.</li>
          <li>Buka YouTube Create dan buat proyek baru.</li>
          <li>Impor MP4 dari galeri, edit, tambah musik, voice-over, teks, dan subtitle.</li>
        </ol>
        <a href={appIntent} style={primary}>Buka aplikasi YouTube Create ↗</a>
        <a href="https://play.google.com/store/apps/details?id=com.google.android.apps.youtube.producer" target="_blank" rel="noreferrer" style={{ display: "block", color: "#f5bd4f", marginTop: 14 }}>Install / update YouTube Create di Google Play ↗</a>
      </section>
      <section style={panel}>
        <h2 style={heading}>2. Siapkan judul dan deskripsi</h2>
        <label style={label}>Judul video</label>
        <textarea style={field} rows={2} value={title} onChange={e => setTitle(e.target.value)} />
        <button style={secondary} onClick={() => copy(title, "Judul")}>Salin judul</button>
        <label style={label}>Deskripsi</label>
        <textarea style={{ ...field, minHeight: 140 }} value={description} onChange={e => setDescription(e.target.value)} />
        <button style={secondary} onClick={() => copy(description, "Deskripsi")}>Salin deskripsi</button>
        <label style={label}>Tag / kata kunci</label>
        <textarea style={field} rows={2} value={tags} onChange={e => setTags(e.target.value)} />
        <button style={secondary} onClick={() => copy(tags, "Tag")}>Salin tag</button>
        {copied && <p style={{ color: "#f5bd4f", fontSize: 13 }}>{copied}</p>}
      </section>
      <section style={panel}>
        <h2 style={heading}>3. Upload melalui YouTube Create</h2>
        <ol style={{ color: "#c4cce0", lineHeight: 1.9, paddingLeft: 22 }}>
          <li>Buka proyek video dan pilih Export.</li>
          <li>Pilih Upload to YouTube.</li>
          <li>Tempel judul dan deskripsi yang sudah disiapkan.</li>
          <li>Pilih thumbnail, visibilitas, dan audiens.</li>
          <li>Periksa kembali, lalu tekan Upload video.</li>
        </ol>
        <p style={{ color: "#aab4cc", fontSize: 12, lineHeight: 1.6 }}>Upload tidak dilakukan otomatis oleh AI Money Factory. Anda tetap mengonfirmasi sendiri di aplikasi YouTube Create.</p>
      </section>
      <p style={{ color: "#8792aa", fontSize: 12, lineHeight: 1.6 }}>YouTube Create adalah aplikasi Android terpisah. AI Money Factory menyiapkan alur dan metadata, lalu menyerahkan proses editing/publikasi ke aplikasi resmi. Integrasi langsung antar-aplikasi tidak tersedia melalui API publik YouTube Create.</p>
    </div>
  </main>;
}

const panel: React.CSSProperties = { background: "#141c31", border: "1px solid #27324b", borderRadius: 15, padding: 18, marginTop: 16 };
const heading: React.CSSProperties = { fontSize: 19, margin: "0 0 14px" };
const label: React.CSSProperties = { display: "block", fontSize: 13, color: "#b9c3d8", margin: "14px 0 6px" };
const field: React.CSSProperties = { boxSizing: "border-box", width: "100%", padding: 12, borderRadius: 9, border: "1px solid #35415c", background: "#0d1426", color: "#fff", fontSize: 14 };
const primary: React.CSSProperties = { display: "block", textAlign: "center", textDecoration: "none", padding: 15, borderRadius: 11, background: "#f5bd4f", color: "#211707", fontWeight: 800 };
const secondary: React.CSSProperties = { marginTop: 8, padding: "10px 13px", borderRadius: 9, border: "1px solid #52617e", background: "#202b43", color: "#fff", fontWeight: 700 };
