"use client";

import { useState } from "react";

type Mode = "video" | "character" | "audio" | "template";
const themes = ["3D Kartun Sinematik", "Anime Jepang", "Realistis / Live Action", "Minimalis Premium", "Edukasi Ceria", "Humor Komedi", "Horor Misteri", "Custom"];
const voices = ["Kore","Puck","Charon","Aoede","Leda","Orus","Zephyr","Fenrir","Sadachbia","Algenib","Achernar","Gacrux"];
const presets: Record<string,string> = {
  "3D Kartun Sinematik":"3D cartoon cinematic, expressive face, soft cinematic lighting, detailed textures",
  "Anime Jepang":"Japanese anime, clean line art, expressive eyes, cinematic composition",
  "Realistis / Live Action":"Photorealistic, natural skin texture, realistic lighting, cinematic camera",
  "Minimalis Premium":"Minimal premium design, clean composition, elegant typography, generous whitespace",
  "Edukasi Ceria":"Bright educational visuals, friendly shapes, clear hierarchy, playful but readable",
  "Humor Komedi":"Playful comedic timing, expressive poses, vibrant colors, exaggerated reactions",
  "Horor Misteri":"Cinematic mystery, atmospheric shadows, moody lighting, suspenseful composition"
};

export default function CreativeStudio() {
  const [mode,setMode]=useState<Mode>("video");
  const [theme,setTheme]=useState("3D Kartun Sinematik");
  const [customTheme,setCustomTheme]=useState("");
  const [name,setName]=useState("Ardi");
  const [description,setDescription]=useState("Tokoh utama pria muda bergaya 3D kartun, ramah, ekspresif, memakai pakaian kasual.");
  const [imageData,setImageData]=useState("");
  const [imageName,setImageName]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [characterResult,setCharacterResult]=useState("");
  const [audioText,setAudioText]=useState("");
  const [voice,setVoice]=useState("Kore");
  const [voiceStyle,setVoiceStyle]=useState("Narator laki-laki dewasa, suara hangat, santai, jelas, ekspresif, tempo sedang, bahasa Indonesia.");
  const [audioUrl,setAudioUrl]=useState("");
  const [platform,setPlatform]=useState("Canva");
  const [templateType,setTemplateType]=useState("Konten media sosial");
  const [templateTitle,setTemplateTitle]=useState("Judul Konten Anda");
  const [templateSubtitle,setTemplateSubtitle]=useState("Tulis pesan utama di sini");
  const [templateFile,setTemplateFile]=useState("");
  const [guideOpen,setGuideOpen]=useState(true);

  const themePrompt = theme === "Custom" ? customTheme.trim() : (presets[theme] || theme);
  function handleImage(file?:File) {
    if(!file)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)){setError("Gunakan gambar PNG, JPG, atau WebP.");return;}
    if(file.size>5*1024*1024){setError("Ukuran gambar maksimal 5 MB.");return;}
    const reader=new FileReader();
    reader.onload=()=>{setImageData(String(reader.result||""));setImageName(file.name);setError("");};
    reader.readAsDataURL(file);
  }
  function saveCharacter(data:string) {
    try { sessionStorage.setItem("amf-character-reference",data); sessionStorage.setItem("amf-character-name",name); }
    catch { setError("Gambar terlalu besar untuk disimpan sementara. Unduh gambar lalu unggah di halaman Animasi."); }
  }
  async function makeCharacter() {
    setBusy(true);setError("");setCharacterResult("");
    try{
      const res=await fetch("/api/character/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,prompt:description,style:themePrompt,imageData})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"Gagal membuat karakter.");
      setCharacterResult(data.imageData);saveCharacter(data.imageData);
    }catch(e){setError(e instanceof Error?e.message:"Gagal membuat karakter.");}
    finally{setBusy(false);}
  }
  async function makeAudio() {
    setBusy(true);setError("");setAudioUrl("");
    try{
      const res=await fetch("/api/audio/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:audioText,voice,style:voiceStyle})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"Gagal membuat audio.");
      const bytes=Uint8Array.from(atob(data.audioData),c=>c.charCodeAt(0));
      const url=URL.createObjectURL(new Blob([bytes],{type:data.mimeType||"audio/wav"}));
      setAudioUrl(url);
    }catch(e){setError(e instanceof Error?e.message:"Gagal membuat audio.");}
    finally{setBusy(false);}
  }
  function makeTemplate() {
    const accent="#F4BC4D", bg="#111827";
    const safe=(s:string)=>s.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;").split(String.fromCharCode(39)).join("&apos;");
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${bg}"/><circle cx="930" cy="170" r="240" fill="${accent}" opacity=".13"/><rect x="68" y="72" width="944" height="1206" rx="36" fill="none" stroke="${accent}" stroke-width="4"/><text x="120" y="230" fill="${accent}" font-family="Arial" font-size="28" font-weight="bold" letter-spacing="6">${safe(platform.toUpperCase())} TEMPLATE</text><text x="120" y="540" fill="#FFFFFF" font-family="Arial" font-size="76" font-weight="bold">${safe(templateTitle)}</text><text x="120" y="650" fill="#D6D9E0" font-family="Arial" font-size="34">${safe(templateSubtitle)}</text><rect x="120" y="790" width="840" height="300" rx="22" fill="#263247" stroke="${accent}" stroke-width="2" stroke-dasharray="12 12"/><text x="540" y="950" text-anchor="middle" fill="#AAB4C5" font-family="Arial" font-size="30">AREA FOTO / VIDEO</text><text x="120" y="1180" fill="${accent}" font-family="Arial" font-size="25">BRAND / LOGO</text><text x="960" y="1180" text-anchor="end" fill="#FFFFFF" font-family="Arial" font-size="24">EDIT SESUAI KEBUTUHAN</text></svg>`;
    const blob=new Blob([svg],{type:"image/svg+xml"});
    const url=URL.createObjectURL(blob);setTemplateFile(url);
  }
  function downloadGuide() {
    const guide = platform==="CapCut"
      ? `TEMPLATE CAPCUT — ${templateTitle}\nTema: ${themePrompt}\nJenis: ${templateType}\n\nURUTAN EDIT\n1. Buat proyek baru format 9:16.\n2. Masukkan 5-8 foto/klip pengganti.\n3. Susun hook 0-3 detik, isi utama, lalu CTA.\n4. Tambahkan transisi sederhana dan teks sesuai beat musik.\n5. Atur durasi tiap klip, subtitle, dan audio.\n6. Ekspor MP4 untuk uji hasil.\n7. Jika akun memiliki Creator Center/akses kreator, pilih Posting > Publikasikan sebagai Template.\n\nCatatan: file ini adalah panduan susunan template, bukan file proyek CapCut yang dapat langsung diimpor.`
      : `TEMPLATE CANVA — ${templateTitle}\nTema: ${themePrompt}\nJenis: ${templateType}\nUkuran: 1080 x 1350 px\n\nBuka Canva > Buat desain > Impor file SVG hasil unduhan. Ganti judul, subjudul, foto, dan logo. Simpan sebagai desain baru agar bisa digunakan ulang.\n\nCatatan: SVG ini merupakan dasar visual; tingkat editabilitas elemen bergantung pada cara Canva mengimpor SVG.`;
    const url=URL.createObjectURL(new Blob([guide],{type:"text/plain;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="panduan-template-"+platform.toLowerCase()+".txt";a.click();URL.revokeObjectURL(url);
  }
  const guide = mode==="video" ? ["Pilih tema dan tulis ide adegan.","Siapkan karakter AI atau unggah gambar karakter sendiri.","Tekan lanjut ke Animasi AI untuk memilih durasi dan format.","Tunggu Google merender video, lalu putar dan unduh MP4.","Lanjutkan editing di CapCut atau YouTube Create."]
    : mode==="character" ? ["Tentukan nama dan ciri-ciri karakter.","Pilih tema visual; unggah gambar jika ingin mempertahankan karakter yang sudah ada.","Tekan Buat Karakter AI dan periksa hasilnya.","Simpan gambar; karakter sementara akan dibawa ke halaman Animasi.","Gunakan gambar hasil sebagai referensi saat membuat video."]
    : mode==="audio" ? ["Tempel naskah yang ingin dibacakan.","Pilih suara dan gaya penyampaian.","Tekan Buat Audio dan tunggu proses Google.","Dengarkan hasilnya, lalu unduh WAV.","Masukkan audio ke video atau editor pilihan."]
    : ["Pilih Canva atau CapCut dan jenis template.","Pilih tema visual atau tulis tema custom.","Isi judul dan subjudul template.","Buat desain dasar dan unduh file/panduan.","Impor ke Canva atau susun proyek di CapCut; ikuti petunjuk publikasi."];
  return <main style={{minHeight:"100vh",background:"#0b1020",color:"#f5f6fb",fontFamily:"Arial,sans-serif",padding:"18px 14px 60px"}}>
    <div style={{maxWidth:960,margin:"auto"}}>
      <nav style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:13}}><a href="/" style={nav}>← Dashboard</a><a href="/brain" style={nav}>Super Brain</a><a href="/animation" style={nav}>Animasi</a><a href="/render" style={nav}>Audio + Video</a><a href="/motion" style={nav}>Motion</a></nav>
      <div style={{marginTop:26,color:"#f5bd4f",fontSize:12,letterSpacing:2,fontWeight:800}}>AI MONEY FACTORY · CREATIVE STUDIO</div>
      <h1 style={{fontSize:"clamp(30px,6vw,46px)",lineHeight:1.08,margin:"10px 0"}}>Mau membuat apa hari ini?</h1>
      <p style={{color:"#aab4cc",lineHeight:1.6,maxWidth:700}}>Pilih satu tujuan. Kami pandu langkah demi langkah—tanpa menu yang berbelit-belit.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:9,marginTop:18}}>
        {([["video","Video / Animasi","Buat video dari ide dan karakter."],["character","Buat Karakter","Karakter baru atau dari gambar sendiri."],["audio","Text ke Audio","Buat narasi dengan suara Google AI."],["template","Template Desain","Canva, CapCut, dan lainnya."]] as [Mode,string,string][]).map(([id,title,desc])=><button key={id} onClick={()=>{setMode(id);setError("");}} style={{...tile,borderColor:mode===id?"#f5bd4f":"#2b3650",background:mode===id?"#332b1c":"#141c31"}}><b>{title}</b><span style={{fontSize:12,color:"#aab4cc",lineHeight:1.4}}>{desc}</span></button>)}
      </div>
      <section style={panel}>
        <h2 style={h2}>1. Pilih tema</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:8}}>
          {themes.map(t=><button key={t} onClick={()=>setTheme(t)} style={{...choice,borderColor:theme===t?"#f5bd4f":"#35415c",color:theme===t?"#f5bd4f":"#e8ebf2"}}>{t}</button>)}
        </div>
        {theme==="Custom"&&<><label style={label}>Tema buatan sendiri</label><textarea value={customTheme} onChange={e=>setCustomTheme(e.target.value)} placeholder="Contoh: 3D kartun lucu, warna pastel, pencahayaan hangat, latar kampung Indonesia..." style={field}/></>}
      </section>
      {mode==="video"&&<section style={panel}>
        <h2 style={h2}>2. Ide video</h2>
        <label style={label}>Nama karakter</label><input style={field} value={name} onChange={e=>setName(e.target.value)}/>
        <label style={label}>Adegan yang ingin dibuat</label><textarea style={field} rows={4} value={description} onChange={e=>setDescription(e.target.value)}/>
        <label style={label}>Gambar karakter (opsional)</label><input style={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>handleImage(e.target.files?.[0])}/>
        {imageName&&<p style={muted}>Gambar dipilih: {imageName}</p>}
        <button style={primary} onClick={()=>{if(imageData)saveCharacter(imageData);sessionStorage.setItem("amf-character-name",name);sessionStorage.setItem("amf-creative-theme",themePrompt);window.location.href="/animation";}}>Lanjut ke pengaturan video →</button>
      </section>}
      {mode==="character"&&<section style={panel}>
        <h2 style={h2}>2. Buat karakter</h2>
        <label style={label}>Nama karakter</label><input style={field} value={name} onChange={e=>setName(e.target.value)}/>
        <label style={label}>Ciri-ciri karakter</label><textarea style={field} rows={4} value={description} onChange={e=>setDescription(e.target.value)}/>
        <label style={label}>Gambar referensi (opsional, untuk mempertahankan identitas karakter)</label><input style={field} type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>handleImage(e.target.files?.[0])}/>
        {imageName&&<p style={muted}>Referensi: {imageName}</p>}
        <button disabled={busy||!description.trim()||(theme==="Custom"&&!customTheme.trim())} style={primary} onClick={makeCharacter}>{busy?"Sedang membuat karakter…":"Buat Karakter dengan Google AI →"}</button>
        {characterResult&&<><img src={characterResult} alt="Karakter hasil AI" style={{width:"100%",maxWidth:430,display:"block",margin:"18px auto",borderRadius:14}}/><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><a href={characterResult} download="karakter-ai.png" style={secondary}>Unduh gambar karakter</a><button style={primary} onClick={()=>{saveCharacter(characterResult);window.location.href="/animation";}}>Gunakan untuk animasi →</button></div></>}
      </section>}
      {mode==="audio"&&<section style={panel}>
        <h2 style={h2}>2. Ubah teks menjadi suara</h2>
        <label style={label}>Naskah yang dibacakan</label><textarea style={field} rows={7} maxLength={8000} value={audioText} onChange={e=>setAudioText(e.target.value)} placeholder="Tempel naskah narasi di sini..."/>
        <div style={row}><div style={{flex:1}}><label style={label}>Pilih suara Google</label><select style={field} value={voice} onChange={e=>setVoice(e.target.value)}>{voices.map(v=><option key={v}>{v}</option>)}</select></div></div>
        <label style={label}>Gaya suara</label><textarea style={field} rows={2} value={voiceStyle} onChange={e=>setVoiceStyle(e.target.value)}/>
        <button disabled={busy||!audioText.trim()} style={primary} onClick={makeAudio}>{busy?"Google sedang membuat audio…":"Buat Audio dengan Google AI →"}</button>
        {audioUrl&&<div style={{marginTop:16}}><audio controls src={audioUrl} style={{width:"100%"}}/><a href={audioUrl} download="narasi-ai-money-factory.wav" style={{...secondary,display:"inline-block",marginTop:10}}>Unduh audio WAV</a></div>}
        <p style={muted}>Audio dibuat langsung melalui Gemini TTS. Penggunaan API dapat memakai kuota atau menimbulkan biaya Google.</p>
      </section>}
      {mode==="template"&&<section style={panel}>
        <h2 style={h2}>2. Buat template</h2>
        <label style={label}>Platform tujuan</label><div style={row}>{["Canva","CapCut","Lainnya"].map(p=><button key={p} onClick={()=>{setPlatform(p);setTemplateFile("");}} style={{...choice,flex:1,borderColor:platform===p?"#f5bd4f":"#35415c"}}>{p}</button>)}</div>
        <label style={label}>Jenis template</label><select style={field} value={templateType} onChange={e=>setTemplateType(e.target.value)}>{["Konten media sosial","Poster promosi","Thumbnail YouTube","Story 9:16","Video edukasi","Video affiliate","Intro / outro","Carousel"].map(x=><option key={x}>{x}</option>)}</select>
        <label style={label}>Judul template</label><input style={field} value={templateTitle} onChange={e=>setTemplateTitle(e.target.value)}/>
        <label style={label}>Subjudul</label><input style={field} value={templateSubtitle} onChange={e=>setTemplateSubtitle(e.target.value)}/>
        <button style={primary} onClick={makeTemplate}>Buat desain dasar →</button>
        {templateFile&&<div style={{marginTop:18}}><img src={templateFile} alt="Pratinjau template" style={{width:"100%",maxWidth:320,borderRadius:12,border:"1px solid #35415c"}}/><div style={{display:"flex",gap:9,flexWrap:"wrap",marginTop:12}}><a href={templateFile} download="template-ai-money-factory.svg" style={secondary}>Unduh desain SVG</a><button onClick={downloadGuide} style={secondary}>Unduh petunjuk penggunaan</button></div>{platform==="Canva"?<a href="https://www.canva.com/" target="_blank" rel="noreferrer" style={{...primary,display:"block",textAlign:"center",textDecoration:"none",marginTop:12}}>Buka Canva untuk impor dan edit →</a>:<a href="https://www.capcut.com/" target="_blank" rel="noreferrer" style={{...primary,display:"block",textAlign:"center",textDecoration:"none",marginTop:12}}>Buka CapCut untuk menyusun template →</a>}</div>}
        <p style={muted}>{platform==="CapCut"?"CapCut belum menyediakan API publik umum untuk membuat dan menerbitkan proyek template langsung dari aplikasi ini. Kami siapkan panduan susunan; publikasi template memerlukan akses Creator Center di aplikasi CapCut.":"Desain SVG adalah dasar visual untuk diimpor ke Canva. Koneksi OAuth Canva diperlukan bila ingin membuat dan menyimpan desain langsung ke akun Canva."}</p>
      </section>}
      {error&&<p style={{color:"#ff9b9b",background:"#3a1d27",padding:12,borderRadius:9}}>{error}</p>}
      <section style={panel}>
        <button onClick={()=>setGuideOpen(!guideOpen)} style={{...secondary,width:"100%",textAlign:"left"}}>{guideOpen?"Petunjuk penggunaan ▲":"Petunjuk penggunaan ▼"}</button>
        {guideOpen&&<ol style={{paddingLeft:22,color:"#c6cede",lineHeight:1.8,fontSize:14,marginBottom:0}}>{guide.map((s,i)=><li key={i}>{s}</li>)}</ol>}
      </section>
      <p style={{fontSize:12,color:"#7f8aa2",lineHeight:1.6,marginTop:18}}>Catatan: pembuatan video, gambar, dan audio memakai API Google. Template Canva/CapCut saat ini dibuat sebagai bahan dasar dan panduan impor—bukan penerbitan otomatis ke akun eksternal.</p>
    </div>
  </main>;
}

const panel:React.CSSProperties={background:"#141c31",border:"1px solid #27324b",borderRadius:15,padding:18,marginTop:14};
const h2:React.CSSProperties={fontSize:18,margin:"0 0 14px"};
const label:React.CSSProperties={display:"block",fontSize:13,color:"#b9c3d8",margin:"12px 0 6px"};
const field:React.CSSProperties={boxSizing:"border-box",width:"100%",padding:12,borderRadius:9,border:"1px solid #35415c",background:"#0d1426",color:"#fff",fontSize:14};
const primary:React.CSSProperties={display:"block",width:"100%",padding:14,border:0,borderRadius:10,background:"#f5bd4f",color:"#211707",fontWeight:800,fontSize:14,cursor:"pointer",textDecoration:"none",boxSizing:"border-box",textAlign:"center"};
const secondary:React.CSSProperties={padding:"11px 14px",borderRadius:9,border:"1px solid #52617e",background:"#202b43",color:"#fff",fontWeight:700,textDecoration:"none",fontSize:13,cursor:"pointer"};
const choice:React.CSSProperties={padding:11,borderRadius:9,border:"1px solid #35415c",background:"#0d1426",color:"#e8ebf2",fontSize:13,cursor:"pointer"};
const tile:React.CSSProperties={display:"flex",flexDirection:"column",gap:7,textAlign:"left",padding:13,border:"1px solid",borderRadius:12,color:"#fff",cursor:"pointer"};
const nav:React.CSSProperties={color:"#f5bd4f",textDecoration:"none",fontWeight:700};
const muted:React.CSSProperties={fontSize:12,color:"#98a5bd",lineHeight:1.6};
const row:React.CSSProperties={display:"flex",gap:10,flexWrap:"wrap"};
