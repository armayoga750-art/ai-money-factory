"use client";

import { useEffect, useState } from "react";

type Item = { id:string; title:string; approval?:string; status?:string };
export default function SuperBrain() {
  const [items,setItems]=useState<Item[]>([]);
  const [health,setHealth]=useState("Memeriksa...");
  const [command,setCommand]=useState("");
  const [brainBusy,setBrainBusy]=useState(false);
  const [brainError,setBrainError]=useState("");
  const [brainResult,setBrainResult]=useState<any>(null);
  const [brainHistory,setBrainHistory]=useState<any[]>([]);
  const [provider,setProvider]=useState("auto");
  const [providerInfo,setProviderInfo]=useState<any[]>([]);
  const [activeSkills,setActiveSkills]=useState<any[]>([]);
  useEffect(()=>{
    try {
      const raw=localStorage.getItem("ai-money-factory-v2");
      if(raw) setItems(JSON.parse(raw));
    } catch {}
    try { const saved=JSON.parse(localStorage.getItem("amf-imported-skills-v1")||"[]"); setActiveSkills(Array.isArray(saved)?saved.filter((s:any)=>s.enabled&&typeof s.skillMd==="string").map((s:any)=>({name:s.name,skillMd:s.skillMd.slice(0,12000)})).slice(0,8):[]); } catch {}
    fetch("/api/health").then(r=>r.ok?setHealth("Online"):setHealth("Perlu pemeriksaan")).catch(()=>setHealth("Tidak terhubung"));
    fetch("/api/providers").then(r=>r.ok?r.json():null).then(d=>{if(d?.providers)setProviderInfo(d.providers)}).catch(()=>{});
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
      <nav style={{display:"flex",gap:12,flexWrap:"wrap"}}><a href="/plugins" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:700}}>Plugin & Skill</a><a href="/studio" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:700}}>Creative Studio</a><a href="/" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:800}}>← Dashboard</a><a href="/content" style={{color:"#f5bd4f"}}>Content</a><a href="/motion" style={{color:"#f5bd4f"}}>Motion</a><a href="/animation" style={{color:"#f5bd4f"}}>Animasi</a><a href="/youtube-create" style={{color:"#f5bd4f"}}>YouTube Create</a></nav>
      <span style={{border:"1px solid #3b4965",borderRadius:30,padding:"8px 12px",fontSize:12}}>SUPER BRAIN MANAGER</span>
    </header>
    <section style={{padding:"34px 0 20px"}}>
      <div style={{color:"#f5bd4f",fontSize:12,fontWeight:700,letterSpacing:2}}>PUSAT KENDALI AI</div>
      <h1 style={{fontSize:"clamp(32px,6vw,52px)",margin:"12px 0"}}>Super Brain <span style={{color:"#f5bd4f"}}>Manager</span></h1>
      <p style={{color:"#aab4cc",lineHeight:1.6,maxWidth:680}}>Pusat kendali yang menjalankan AI tersedia secara paralel, menggabungkan hasil, dan mengevaluasi kualitas. Proses berpikir dan produksi internal berjalan otomatis; tindakan eksternal penting tetap dilindungi.</p>
    </section>
    <section style={{margin:"10px 0 22px",background:"#17243a",border:"1px solid #53708f",borderRadius:16,padding:18}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",alignItems:"center"}}>
        <strong style={{color:"#8ee0ad"}}>✓ Skill bawaan GGC aktif — GPT + Gemini + Claude</strong>
        <span style={{fontSize:11,color:"#aab4cc"}}>Edisi 2.0 · diterapkan otomatis pada tugas relevan</span>
      </div>
      <p style={{fontSize:13,color:"#d5deed",lineHeight:1.6,marginBottom:10}}>Super Brain membagi pekerjaan: GPT mengatur naskah dan QA, Gemini menangani rancangan audio/TTS serta timestamp jika didukung, Claude menangani arahan teknis visual dan implementasi jika runtime tersedia.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:8}}>
        {[[ "1 · GPT","Analisis, naskah, orkestrasi, QA"],["2 · Gemini","Audio/TTS dan timestamp bila tersedia"],["3 · Claude","Scene, animasi, implementasi bila tersedia"],["4 · Evaluator","Validasi input, output, dan bukti hasil"]].map(([name,desc])=><div key={name} style={{background:"#0d1426",borderRadius:10,padding:11}}><b style={{fontSize:12,color:"#f5bd4f"}}>{name}</b><div style={{fontSize:11,color:"#aab4cc",lineHeight:1.5,marginTop:5}}>{desc}</div></div>)}
      </div>
      <p style={{fontSize:11,color:"#ffcf75",lineHeight:1.5,marginBottom:0}}>Catatan: skill sudah tertanam pada Super Brain. TTS, timestamp otomatis, render video, dan eksekusi kode tetap bergantung pada API/tool khusus yang benar-benar terhubung; sistem tidak akan mengklaim hasil yang belum dibuat.</p>
    </section>
    <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
      {[[ "Status aplikasi",health],["Total konsep",String(items.length)],["Menunggu persetujuan",String(waiting)],["Disetujui",String(approved)]].map(([k,v])=><div key={k} style={{background:"#141c31",border:"1px solid #27324b",borderRadius:15,padding:17}}><div style={{fontSize:12,color:"#9eabc5"}}>{k}</div><strong style={{display:"block",fontSize:22,marginTop:10,color:"#f5bd4f"}}>{v}</strong></div>)}
    </section>
    <section style={{marginTop:24,background:"#141c31",border:"1px solid #27324b",borderRadius:16,padding:20}}>
      <div style={{color:"#f5bd4f",fontSize:12,fontWeight:700,letterSpacing:1}}>SATU PINTU UNTUK SEMUA SPESIALIS</div>
      <h2 style={{margin:"8px 0"}}>Perintah Super Brain</h2>
      <p style={{color:"#aab4cc",fontSize:14,lineHeight:1.6}}>Tulis kebutuhan Anda. Super Brain menjalankan semua penyedia AI yang API key-nya tersedia secara paralel, lalu menyatukan dan memeriksa hasilnya. Modul spesialis akan diaktifkan bertahap sesuai integrasi nyata.</p>
      <div style={{display:"flex",justifyContent:"space-between",gap:8,flexWrap:"wrap",fontSize:12,color:"#aab4cc",margin:"8px 0 12px"}}><span>Skill aktif: {activeSkills.length}</span><a href="/plugins" style={{color:"#f5bd4f"}}>Kelola / tambah skill ZIP →</a></div><label style={{display:"block",fontSize:13,color:"#b9c3d8",margin:"10px 0 6px"}}>Mesin AI untuk menjalankan tugas</label><select value={provider} onChange={e=>setProvider(e.target.value)} style={{boxSizing:"border-box",width:"100%",padding:12,borderRadius:10,border:"1px solid #35415c",background:"#0d1426",color:"#fff",marginBottom:10}}><option value="auto">Otomatis — pilih AI tersedia + cadangan</option><option value="gemini">Google Gemini / AI Studio</option><option value="claude">Anthropic Claude</option><option value="openai">OpenAI</option><option value="openrouter">OpenRouter — model multi-provider</option><option value="groq">Groq</option></select><div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:12}}>{providerInfo.map(p=><span key={p.id} style={{fontSize:11,padding:"6px 9px",borderRadius:20,border:"1px solid "+(p.connected?"#3b7657":"#4b5873"),color:p.connected?"#8ee0ad":"#aab4cc"}}>{p.name}: {p.connected?"API terpasang":"belum terhubung"}</span>)}</div><textarea value={command} onChange={e=>setCommand(e.target.value)} placeholder="Contoh: Buat strategi konten 7 hari, siapkan naskah video, prompt visual, dan caption..." style={{boxSizing:"border-box",width:"100%",minHeight:100,padding:13,borderRadius:10,border:"1px solid #35415c",background:"#0d1426",color:"#fff",fontSize:14}}/>
      <button disabled={brainBusy||!command.trim()} onClick={async()=>{
        setBrainBusy(true);setBrainError("");setBrainResult(null);
        try{
          const res=await fetch("/api/brain",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:command,history:brainHistory,provider,skills:activeSkills})});
          const data=await res.json();if(!res.ok)throw new Error(data.error||"Super Brain gagal.");
          setBrainResult(data);setBrainHistory(old=>[...old,{user:command,result:data.result,module:data.module}].slice(-8));setCommand("");
        }catch(e){setBrainError(e instanceof Error?e.message:"Koneksi gagal.");}
        finally{setBrainBusy(false);}
      }} style={{marginTop:12,padding:"13px 18px",border:0,borderRadius:10,background:"#f5bd4f",color:"#211707",fontWeight:800}}>{brainBusy?"Super Brain sedang bekerja...":"Jalankan perintah →"}</button>
      {brainError&&<p style={{color:"#ff9b9b"}}>{brainError}</p>}
      {brainResult&&<article style={{marginTop:16,padding:15,background:"#0d1426",border:"1px solid #35415c",borderRadius:12}}>
        <div style={{fontSize:12,color:"#f5bd4f"}}>AI yang berhasil bekerja: {(brainResult.providers_used||[]).map((p:any)=>p.provider+" / "+p.model).join(" · ")||brainResult.provider_used}</div>{brainResult.providers_failed?.length>0&&<div style={{fontSize:12,color:"#ffb4a8",marginTop:5}}>AI gagal: {brainResult.providers_failed.join(" · ")}</div>}<div style={{fontSize:11,color:"#aab4cc",marginTop:4}}>Mode: {brainResult.orchestration||"otomatis"}{brainResult.fallback_used?" · cadangan otomatis":""}</div><div style={{fontSize:12,color:"#f5bd4f",marginTop:5}}>MODUL TERPILIH: {(brainResult.module||[]).join(" · ")}</div>
        <h3 style={{marginBottom:8}}>Hasil kerja</h3><p style={{whiteSpace:"pre-wrap",lineHeight:1.65,color:"#e5e9f2"}}>{brainResult.result}</p>
        <div style={{borderTop:"1px solid #2b3650",paddingTop:10,marginTop:12,fontSize:13,color:"#aab4cc"}}><b>Pemeriksaan:</b> {brainResult.quality_check}</div>
        {brainResult.needs_external_integration&&<p style={{fontSize:13,color:"#f5bd4f"}}>Integrasi eksternal yang masih dibutuhkan: {(brainResult.missing_integrations||[]).join(", ")||"lihat instruksi hasil."}</p>}
        <p style={{fontSize:13,color:brainResult.requires_approval?"#ffcf75":"#8ee0ad"}}>{brainResult.requires_approval?"Menunggu persetujuan sebelum tindakan penting.":"Tidak ada tindakan eksternal yang dijalankan."}</p>
        <p style={{fontSize:13,color:"#aab4cc"}}><b>Langkah berikutnya:</b> {brainResult.next_step}</p>
      </article>}
    </section>
        <section style={{marginTop:24,background:"#141c31",border:"1px solid #27324b",borderRadius:16,padding:20}}><h2 style={{marginTop:0}}>Motion & Editing Studio</h2><p style={{color:"#aab4cc",fontSize:14}}>Susun gerakan tubuh, ekspresi wajah, kamera, pencahayaan, dan audio menjadi prompt produksi video.</p><a href="/motion" style={{display:"inline-block",marginTop:8,background:"#f5bd4f",color:"#211707",padding:"12px 16px",borderRadius:10,textDecoration:"none",fontWeight:800}}>Buka Motion & Editing Studio →</a></section>
    <section style={{marginTop:24,background:"#141c31",border:"1px solid #27324b",borderRadius:16,padding:20}}>
      <h2 style={{marginTop:0}}>Rencana produksi harian</h2>
      <p style={{color:"#aab4cc",fontSize:14}}>Target: 3 video per hari. Pembuatan internal dapat berjalan otomatis; unggah/publikasi ke akun eksternal tetap perlu otorisasi akun dan kontrol keamanan.</p>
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
    <p style={{color:"#78849e",fontSize:12,marginTop:28}}>Status harus dibaca apa adanya: koneksi API hanya menunjukkan kunci tersedia, bukan bukti semua model berhasil. Super Brain menguji model saat perintah dijalankan. Pemanggilan banyak model dapat menambah biaya penggunaan; pantau pemakaian tiap penyedia.</p>
  </main>;
}
