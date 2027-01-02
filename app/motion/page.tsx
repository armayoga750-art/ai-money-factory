"use client";

import { useState } from "react";

const motionGroups = [
  { title: "Gerak dasar tubuh", items: ["Bernapas alami", "Berjalan", "Berlari", "Melompat", "Duduk dan berdiri", "Jongkok", "Membungkuk", "Menoleh", "Mengayunkan tangan"] },
  { title: "Gerak aksi", items: ["Memukul", "Menangkis", "Menendang", "Mengayuh sepeda", "Menari", "Olahraga", "Mengangkat benda", "Jatuh dan bangkit"] },
  { title: "Wajah dan komunikasi", items: ["Berbicara dan lip-sync", "Berkedip", "Tersenyum", "Tertawa", "Menangis", "Marah", "Terkejut", "Gerak mata dan alis"] },
  { title: "Interaksi karakter", items: ["Berjabat tangan", "Berpelukan", "Berdialog berdua", "Menunjuk objek", "Memberi dan menerima benda", "Berjalan bersama"] }
];
const editGroups = [
  { title: "Kamera dan tempo", items: ["Close-up", "Wide shot", "Tracking shot", "Pan dan tilt", "Zoom in/out", "Slow motion", "Speed ramp", "Cut dan transisi"] },
  { title: "Gambar", items: ["Pencahayaan sinematik", "Koreksi warna", "Color grading", "Bayangan realistis", "Stabilisasi", "Penghapusan background", "Depth of field", "Efek visual"] },
  { title: "Suara", items: ["Sinkronisasi bibir", "Voice-over", "Musik latar", "Efek suara", "Pengurangan noise", "Mixing audio", "Subtitle otomatis"] }
];

export default function MotionStudio() {
  const [character,setCharacter]=useState("Ardi");
  const [motion,setMotion]=useState("Berjalan");
  const [style,setStyle]=useState("3D kartun sinematik realistis");
  const [scene,setScene]=useState("Karakter berjalan santai di lingkungan");
  const [selected,setSelected]=useState<string[]>(["Pencahayaan sinematik","Tracking shot","Sinkronisasi bibir"]);
  const [result,setResult]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  function toggle(item:string){setSelected(old=>old.includes(item)?old.filter(x=>x!==item):[...old,item]);}
  async function generate(){
    setLoading(true);setError("");setResult("");
    try{
      const res=await fetch("/api/motion-prompt",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({character,motion,style,scene,editing:selected})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"Gagal membuat arahan.");
      setResult(data.prompt||"");
    }catch(e){setError(e instanceof Error?e.message:"Terjadi kesalahan.");}
    finally{setLoading(false);}
  }
  async function copy(){try{await navigator.clipboard.writeText(result);alert("Prompt berhasil disalin.");}catch{alert("Salin teks secara manual.");}}
  return <main style={{minHeight:"100vh",background:"#0b1020",color:"#f5f6fb",fontFamily:"Arial,sans-serif",padding:"22px 15px 60px"}}>
    <div style={{maxWidth:980,margin:"auto"}}>
      <nav style={{display:"flex",gap:12,flexWrap:"wrap"}}><a href="/studio" style={{color:"#f5bd4f",textDecoration:"none",fontWeight:700}}>Creative Studio</a><a href="/" style={{color:"#f5bd4f"}}>← Dashboard</a><a href="/brain" style={{color:"#f5bd4f"}}>Super Brain</a><a href="/content" style={{color:"#f5bd4f"}}>Content</a><a href="/animation" style={{color:"#f5bd4f"}}>Animasi</a><a href="/youtube-create" style={{color:"#f5bd4f"}}>YouTube Create</a></nav>
      <div style={{marginTop:30,color:"#f5bd4f",fontSize:12,letterSpacing:2,fontWeight:700}}>AI MONEY FACTORY · MOTION & EDIT</div>
      <h1 style={{fontSize:"clamp(30px,6vw,48px)",margin:"10px 0"}}>Motion & Editing Studio</h1>
      <p style={{color:"#aab4cc",lineHeight:1.6}}>Susun gerakan karakter, arahan kamera, pencahayaan, visual, dan audio menjadi prompt produksi yang terstruktur.</p>
      <a href="/animation" style={{display:"block",marginTop:16,padding:15,borderRadius:12,background:"#f5bd4f",color:"#211707",fontWeight:800,textAlign:"center",textDecoration:"none"}}>▶ Buat animasi langsung dengan Google Video AI →</a>
      <section style={panel}>
        <h2 style={h2}>Karakter dan adegan</h2>
        <label style={label}>Nama karakter</label><input style={field} value={character} onChange={e=>setCharacter(e.target.value)} placeholder="Contoh: Ardi"/>
        <label style={label}>Gerakan utama</label><select style={field} value={motion} onChange={e=>setMotion(e.target.value)}>{motionGroups.flatMap(g=>g.items).map(x=><option key={x}>{x}</option>)}</select>
        <label style={label}>Gaya visual</label><select style={field} value={style} onChange={e=>setStyle(e.target.value)}><option>3D kartun sinematik realistis</option><option>Fotorealistis</option><option>Anime sinematik</option><option>3D stylized</option><option>Footage live action</option></select>
        <label style={label}>Deskripsi adegan</label><textarea style={{...field,minHeight:90}} value={scene} onChange={e=>setScene(e.target.value)}/>
      </section>
      {[...motionGroups.slice(0,0),...editGroups].map(g=><section style={panel} key={g.title}><h2 style={h2}>{g.title}</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:9}}>{g.items.map(item=><label key={item} style={{display:"flex",alignItems:"center",gap:8,padding:"10px",background:selected.includes(item)?"#3b321e":"#0d1426",border:"1px solid "+(selected.includes(item)?"#f5bd4f":"#2b3650"),borderRadius:9,fontSize:13}}><input type="checkbox" checked={selected.includes(item)} onChange={()=>toggle(item)}/>{item}</label>)}</div></section>)}
      <section style={panel}>
        <h2 style={h2}>Gerakan karakter yang tersedia</h2>
        {motionGroups.map(g=><div key={g.title} style={{marginBottom:14}}><b style={{fontSize:14,color:"#f5bd4f"}}>{g.title}</b><p style={{color:"#bdc6d8",fontSize:13,lineHeight:1.8,margin:"6px 0"}}>{g.items.join(" · ")}</p></div>)}
        <p style={{fontSize:12,color:"#aab4cc"}}>Daftar ini adalah katalog arahan. Gerakan aktual perlu dirender oleh mesin video/animasi yang terhubung.</p>
      </section>
      <button onClick={generate} disabled={loading} style={{width:"100%",padding:16,border:0,borderRadius:12,background:"#f5bd4f",color:"#211707",fontWeight:800,fontSize:15}}>{loading?"Menyusun arahan produksi...":"Buat prompt gerakan & editing →"}</button>
      {error&&<p style={{color:"#ff9b9b"}}>{error}</p>}
      {result&&<section style={panel}><h2 style={h2}>Prompt produksi</h2><textarea readOnly value={result} style={{...field,minHeight:260}}/><button onClick={copy} style={{...secondary,marginTop:10}}>Salin prompt</button></section>}
      <p style={{fontSize:12,color:"#8792aa",lineHeight:1.6,marginTop:20}}>Status: penyusun prompt AI. Belum merender gerakan video, belum melakukan lip-sync, dan belum mengedit file video secara langsung.</p>
    </div>
  </main>;
}
const panel:React.CSSProperties={background:"#141c31",border:"1px solid #27324b",borderRadius:15,padding:18,marginTop:16};
const h2:React.CSSProperties={fontSize:18,margin:"0 0 14px"};
const label:React.CSSProperties={display:"block",fontSize:13,color:"#b9c3d8",margin:"12px 0 6px"};
const field:React.CSSProperties={boxSizing:"border-box",width:"100%",padding:12,borderRadius:9,border:"1px solid #35415c",background:"#0d1426",color:"#fff",fontSize:14};
const secondary:React.CSSProperties={padding:"11px 15px",borderRadius:9,border:"1px solid #52617e",background:"#202b43",color:"#fff",fontWeight:700};
