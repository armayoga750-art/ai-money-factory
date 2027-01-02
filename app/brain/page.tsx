"use client";

import { useEffect, useState } from "react";

type Item = { id:string; title:string; approval?:string; status?:string };
export default function SuperBrain() {
  const [items,setItems]=useState<Item[]>([]);
  const [health,setHealth]=useState("Memeriksa...");
  useEffect(()=>{
    try {
      const raw=localStorage.getItem("ai-money-factory-v2");
      if(raw) setItems(JSON.parse(raw));
    } catch {}
    fetch("/api/health").then(r=>r.ok?setHealth("Online"):setHealth("Perlu pemeriksaan")).catch(()=>setHealth("Tidak terhubung"));
  },[]);
  const waiting=items.filter(x=>x.approval==="Menunggu").length;
  const approved=items.filter(x=>x.approval==="Disetujui").length;
  const modules=[
    ["Konten AI","Aktif","Content Studio sudah dapat membuat 3 konsep video dari topik atau materi."],
    ["Desain AI","Rencana","Membuat desain, materi visual, poster, dan aset brand."],
    ["Marketing AI","Rencana","Menyusun strategi pemasaran, kampanye, dan copywriting."],
    ["Affiliate AI","Rencana","Riset produk, ide promosi, dan naskah konten affiliate."],
    ["Keuangan AI","Rencana","Membantu pencatatan, analisis biaya, dan laporan usaha."],
    ["Customer Service AI","Rencana","Menjawab pertanyaan pelanggan dan membantu layanan."],
    ["Riset AI","Rencana","Mencari, membandingkan, dan merangkum informasi."],
    ["Developer AI / Pengembang AI","Rencana","Membantu membuat, memeriksa, memperbaiki, dan mengembangkan aplikasi serta kode."],
    ["Penerjemah AI","Rencana","Menerjemahkan dan menyesuaikan bahasa serta gaya komunikasi."],
    ["Otomatisasi AI","Rencana","Mengatur alur kerja, jadwal, dan tugas berulang."]
  ];
  const core=[
    ["Manager AI","Pusat kendali","Menerima perintah dan membagi pekerjaan ke modul yang sesuai."],
    ["Specialist AI","Pelaksana ahli","Menangani tugas sesuai bidang masing-masing."],
    ["Memory AI","Memori sistem","Menyimpan konteks, hasil, dan koreksi yang diizinkan."],
    ["Evaluator AI","Pemeriksa kualitas","Menilai hasil dan memberi rekomendasi perbaikan."],
    ["Business AI","Pengembangan usaha","Menganalisis peluang dan strategi pendapatan."],
    ["Safety Controller","Pengaman","Meminta persetujuan sebelum tindakan penting."]
  ];
  return <main style={{maxWidth:1050,margin:"auto",padding:"24px 16px 60px",color:"#f4f5fb",fontFamily:"Arial,sans-serif"}}>
    <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
      <a href="/" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:800}}>← AI MONEY FACTORY</a>
      <span style={{border:"1px solid #3b4965",borderRadius:30,padding:"8px 12px",fontSize:12}}>SUPER BRAIN MANAGER</span>
    </header>
    <section style={{padding:"34px 0 20px"}}>
      <div style={{color:"#f5bd4f",fontSize:12,fontWeight:700,letterSpacing:2}}>PUSAT KENDALI AI</div>
      <h1 style={{fontSize:"clamp(32px,6vw,52px)",margin:"12px 0"}}>Super Brain <span style={{color:"#f5bd4f"}}>Manager</span></h1>
      <p style={{color:"#aab4cc",lineHeight:1.6,maxWidth:680}}>Pantau alur produksi, antrean persetujuan, dan kesiapan modul AI dari satu tempat. Super Brain tidak akan menerbitkan konten tanpa persetujuan Anda.</p>
    </section>
    <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
      {[[ "Status aplikasi",health],["Total konsep",String(items.length)],["Menunggu persetujuan",String(waiting)],["Disetujui",String(approved)]].map(([k,v])=><div key={k} style={{background:"#141c31",border:"1px solid #27324b",borderRadius:15,padding:17}}><div style={{fontSize:12,color:"#9eabc5"}}>{k}</div><strong style={{display:"block",fontSize:22,marginTop:10,color:"#f5bd4f"}}>{v}</strong></div>)}
    </section>
    <section style={{marginTop:24,background:"#141c31",border:"1px solid #27324b",borderRadius:16,padding:20}}><h2 style={{marginTop:0}}>Motion & Editing Studio</h2><p style={{color:"#aab4cc",fontSize:14}}>Susun gerakan tubuh, ekspresi wajah, kamera, pencahayaan, dan audio menjadi prompt produksi video.</p><a href="/motion" style={{display:"inline-block",marginTop:8,background:"#f5bd4f",color:"#211707",padding:"12px 16px",borderRadius:10,textDecoration:"none",fontWeight:800}}>Buka Motion & Editing Studio →</a></section>
    <section style={{marginTop:24,background:"#141c31",border:"1px solid #27324b",borderRadius:16,padding:20}}>
      <h2 style={{marginTop:0}}>Rencana produksi harian</h2>
      <p style={{color:"#aab4cc",fontSize:14}}>Target: 3 video per hari. Buat paket dari Content Studio, periksa hasilnya di Antrean, lalu setujui secara manual.</p>
      <a href="/" style={{display:"inline-block",marginTop:8,background:"#f5bd4f",color:"#211707",padding:"12px 16px",borderRadius:10,textDecoration:"none",fontWeight:800}}>Buka Content Studio →</a>
    </section>
    <section style={{marginTop:24}}>
      <h2>Modul Super Brain</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:12}}>
        {modules.map(([name,state,desc])=><article key={name} style={{background:"#141c31",border:"1px solid #27324b",borderRadius:14,padding:16}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><strong>{name}</strong><span style={{fontSize:11,color:state==="Aktif"?"#8ee0ad":"#f5bd4f"}}>{state}</span></div>
          <p style={{color:"#aab4cc",fontSize:13,lineHeight:1.5}}>{desc}</p>
        </article>)}
      </div>
    </section>
    <section style={{marginTop:28}}>
      <h2>Inti kecerdasan Super Brain</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:12}}>
        {core.map(([name,role,desc])=><article key={name} style={{background:"#10182a",border:"1px solid #27324b",borderRadius:14,padding:16}}>
          <strong>{name}</strong><div style={{color:"#f5bd4f",fontSize:12,marginTop:6}}>{role}</div>
          <p style={{color:"#aab4cc",fontSize:13,lineHeight:1.5}}>{desc}</p>
        </article>)}
      </div>
    </section>
    <p style={{color:"#78849e",fontSize:12,marginTop:28}}>Status harus dibaca apa adanya: Konten AI aktif pada kemampuan yang tersedia sekarang. Sembilan modul lainnya dan lapisan inti Super Brain masih perlu dibangun dan dihubungkan; belum diklaim berfungsi. Target biaya operasional tetap maksimal Rp50.000 per bulan.</p>
  </main>;
}
