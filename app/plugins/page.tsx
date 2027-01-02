"use client";

import { useEffect, useMemo, useState } from "react";
import { unzipSync, strFromU8 } from "fflate";

type Skill={id:string;name:string;description:string;skillMd:string;files:{path:string;size:number}[];enabled:boolean;installedAt:string;warnings:string[]};
const STORE="amf-imported-skills-v1";
const MAX_ZIP=5*1024*1024,MAX_TOTAL=350*1024,MAX_FILES=80;
const panel:React.CSSProperties={background:"#141c31",border:"1px solid #27324b",borderRadius:15,padding:18,marginTop:14};
const field:React.CSSProperties={boxSizing:"border-box",width:"100%",padding:12,borderRadius:9,border:"1px solid #35415c",background:"#0d1426",color:"#fff",fontSize:14};
const button:React.CSSProperties={padding:"11px 14px",borderRadius:9,border:0,background:"#f5bd4f",color:"#211707",fontWeight:800,cursor:"pointer"};
const secondary:React.CSSProperties={padding:"9px 12px",borderRadius:9,border:"1px solid #52617e",background:"#202b43",color:"#fff",fontWeight:700,cursor:"pointer"};
const muted:React.CSSProperties={color:"#aab4cc",fontSize:13,lineHeight:1.6};
function getName(md:string,fallback:string){const m=md.match(/^name:\s*(.+)$/im);return m?.[1]?.trim().replace(/^["']|["']$/g,"")||fallback;}
function getDescription(md:string){const m=md.match(/^description:\s*(.+)$/im);return m?.[1]?.trim().replace(/^["']|["']$/g,"")||"Skill instructions imported from ZIP.";}
export default function PluginsPage(){
 const [skills,setSkills]=useState<Skill[]>([]);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const [selected,setSelected]=useState<Skill|null>(null);
 useEffect(()=>{try{const raw=localStorage.getItem(STORE);if(raw){const data=JSON.parse(raw);if(Array.isArray(data))setSkills(data);}}catch{setError("Data plugin lokal tidak dapat dibaca.");}},[]);
 function save(next:Skill[]){setSkills(next);try{localStorage.setItem(STORE,JSON.stringify(next));}catch{setError("Penyimpanan browser penuh. Hapus plugin lama atau kurangi ukuran file.");}}
 async function importZip(file?:File){
  if(!file)return;setError("");setMessage("");
  if(!file.name.toLowerCase().endsWith(".zip")){setError("Pilih file .zip.");return;}
  if(file.size>MAX_ZIP){setError("Ukuran ZIP maksimal 5 MB.");return;}
  setBusy(true);
  try{
   const warnings:string[]=[];\n   let entryCount=0,declaredTotal=0;
   const archive=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter(info){
    if(info.name.endsWith("/"))return false;
    entryCount++;if(entryCount>MAX_FILES)throw new Error("ZIP berisi lebih dari 80 file.");
    if(info.name.startsWith("/")||info.name.split("/").includes("..")||info.name.includes("\\\\"))throw new Error("ZIP ditolak: ditemukan jalur file yang tidak aman.");
    const ext=info.name.split(".").pop()?.toLowerCase()||"";
    const executable=["js","mjs","cjs","ts","tsx","jsx","py","sh","bat","cmd","ps1","exe","dll","so","dylib","wasm","jar","php","rb"].includes(ext);
    if(executable){warnings.push("File kode tidak diaktifkan: "+info.name);return false;}
    const allowed=["md","txt","json","yaml","yml"];
    if(!allowed.includes(ext)){warnings.push("Jenis file diabaikan: "+info.name);return false;}
    if(info.originalSize>MAX_TOTAL||declaredTotal+info.originalSize>MAX_TOTAL)throw new Error("Total isi teks setelah dibuka maksimal 350 KB.");
    declaredTotal+=info.originalSize;return true;
   }});
   const paths=Object.keys(archive).filter(p=>!p.endsWith("/"));
   if(!paths.length||paths.length>MAX_FILES)throw new Error("ZIP kosong atau jumlah file melebihi batas 80 file.");
   const unsafe=paths.filter(p=>p.startsWith("/")||p.split("/").includes("..")||p.includes("\\"));
   if(unsafe.length)throw new Error("ZIP ditolak: ditemukan jalur file yang tidak aman.");
   const skillPaths=paths.filter(p=>p.split("/").pop()?.toLowerCase()==="skill.md");
   if(!skillPaths.length)throw new Error("Tidak ditemukan SKILL.md. ZIP skill perlu memiliki file SKILL.md di folder utamanya atau subfolder.");
   if(skillPaths.length>1)throw new Error("Ditemukan lebih dari satu SKILL.md. Pisahkan setiap skill menjadi satu ZIP agar tidak tertukar.");
   let total=0;const files:{path:string;size:number}[]=[];let skillMd="";
   for(const path of paths){
    const bytes=archive[path];total+=bytes.length;if(total>MAX_TOTAL)throw new Error("Total isi ZIP setelah dibuka maksimal 350 KB.");
    const ext=path.split(".").pop()?.toLowerCase()||"";
    const executable=["js","mjs","cjs","ts","tsx","jsx","py","sh","bat","cmd","ps1","exe","dll","so","dylib","wasm","jar","php","rb"].includes(ext);
    if(executable){warnings.push("File kode tidak diaktifkan: "+path);continue;}
    const allowed=["md","txt","json","yaml","yml"];
    if(!allowed.includes(ext)){warnings.push("Jenis file diabaikan: "+path);continue;}
    const text=strFromU8(bytes);
    if(path===skillPaths[0])skillMd=text;
    files.push({path,size:bytes.length});
   }
   if(!skillMd.trim())throw new Error("SKILL.md kosong atau tidak dapat dibaca.");
   if(skillMd.length>120000)throw new Error("SKILL.md maksimal 120 KB.");
   const name=getName(skillMd,file.name.replace(/\.zip$/i,""));
   const skill:Skill={id:crypto.randomUUID(),name,description:getDescription(skillMd),skillMd,files,enabled:false,installedAt:new Date().toISOString(),warnings};
   const next=[skill,...skills];const serialized=JSON.stringify(next);
   if(serialized.length>450000)throw new Error("Kapasitas plugin lokal hampir penuh. Hapus skill lama dahulu.");
   save(next);setSelected(skill);setMessage("Skill berhasil diperiksa dan diimpor. Aktifkan jika sudah Anda tinjau.");
  }catch(e){setError(e instanceof Error?e.message:"ZIP gagal dibaca.");}
  finally{setBusy(false);}
 }
 function toggle(id:string){save(skills.map(s=>s.id===id?{...s,enabled:!s.enabled}:s));if(selected?.id===id)setSelected({...selected,enabled:!selected.enabled});}
 function remove(id:string){const next=skills.filter(s=>s.id!==id);save(next);if(selected?.id===id)setSelected(null);setMessage("Skill dihapus dari penyimpanan browser ini.");}
 const enabled=skills.filter(s=>s.enabled).length;
 return <main style={{minHeight:"100vh",background:"#0b1020",color:"#f5f6fb",fontFamily:"Arial,sans-serif",padding:"20px 14px 60px"}}>
  <div style={{maxWidth:900,margin:"auto"}}>
   <nav style={{display:"flex",gap:14,flexWrap:"wrap"}}><a href="/" style={{color:"#f5bd4f"}}>← Dashboard</a><a href="/brain" style={{color:"#f5bd4f"}}>Super Brain</a><a href="/studio" style={{color:"#f5bd4f"}}>Creative Studio</a></nav>
   <p style={{marginTop:28,color:"#f5bd4f",fontSize:12,fontWeight:800,letterSpacing:2}}>AI MONEY FACTORY · EXTENSIONS</p>
   <h1 style={{fontSize:"clamp(30px,6vw,44px)",margin:"8px 0"}}>Plugin & Skill Manager</h1>
   <p style={muted}>Tambahkan kemampuan baru dengan mengimpor paket skill ZIP milik Anda. Skill yang diaktifkan dapat menjadi panduan tambahan untuk Super Brain.</p>
   <section style={panel}>
    <h2 style={{margin:"0 0 8px",fontSize:19}}>Impor skill dari ZIP</h2>
    <p style={muted}>Pilih satu file ZIP yang berisi SKILL.md. File referensi Markdown, TXT, JSON, dan YAML dapat ikut dibaca. File kode tidak akan dijalankan.</p>
    <label style={{display:"block",fontSize:13,color:"#c5cee0",margin:"14px 0 7px"}}>File skill (.zip)</label>
    <input type="file" accept=".zip,application/zip" disabled={busy} onChange={e=>{importZip(e.target.files?.[0]);e.currentTarget.value="";}} style={field}/>
    <div style={{marginTop:12}}><button disabled={busy} onClick={()=>document.getElementById("skill-zip-input")?.click()} style={button}>{busy?"Memeriksa ZIP…":"Pilih dan impor ZIP →"}</button></div>
    {error&&<p style={{color:"#ff9b9b",background:"#3a1d27",padding:12,borderRadius:9}}>{error}</p>}
    {message&&<p style={{color:"#8ee0ad",background:"#163326",padding:12,borderRadius:9}}>{message}</p>}
    <div style={{marginTop:14,borderTop:"1px solid #2b3650",paddingTop:12}}>
     <b style={{fontSize:13}}>Format ZIP yang disarankan</b>
     <pre style={{whiteSpace:"pre-wrap",fontSize:12,color:"#d5dced",background:"#0d1426",padding:12,borderRadius:9}}>nama-skill.zip
└── nama-skill/
    ├── SKILL.md
    ├── references/
    │   └── panduan.md
    └── examples/
        └── contoh.txt</pre>
     <p style={muted}>Batas: ZIP 5 MB, maksimal 80 file, isi teks setelah diekstrak 350 KB. Impor hanya menyimpan instruksi dan dokumen teks yang didukung.</p>
    </div>
   </section>
   <section style={panel}>
    <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",flexWrap:"wrap"}}><h2 style={{margin:0,fontSize:19}}>Skill terpasang</h2><span style={{fontSize:12,color:"#f5bd4f"}}>{skills.length} total · {enabled} aktif</span></div>
    {!skills.length?<p style={muted}>Belum ada skill. Impor ZIP pertama Anda di atas.</p>:<div style={{display:"grid",gap:10,marginTop:14}}>{skills.map(s=><article key={s.id} style={{padding:14,border:"1px solid #35415c",borderRadius:11,background:"#0d1426"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start",flexWrap:"wrap"}}><div style={{flex:1,minWidth:180}}><b>{s.name}</b><p style={{...muted,margin:"5px 0"}}>{s.description}</p><span style={{fontSize:11,color:"#98a5bd"}}>{s.files.length} file teks · {new Date(s.installedAt).toLocaleDateString("id-ID")}</span></div><label style={{display:"flex",gap:7,alignItems:"center",fontSize:12}}><input type="checkbox" checked={s.enabled} onChange={()=>toggle(s.id)}/> Aktifkan</label></div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}><button style={secondary} onClick={()=>setSelected(s)}>Lihat isi</button><button style={secondary} onClick={()=>remove(s.id)}>Hapus</button></div>
    </article>)}</div>}
   </section>
   {selected&&<section style={panel}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}><h2 style={{fontSize:18,margin:0}}>Pratinjau: {selected.name}</h2><button style={secondary} onClick={()=>setSelected(null)}>Tutup</button></div><p style={muted}>Isi SKILL.md akan diberikan sebagai konteks instruksi kepada Super Brain hanya jika skill diaktifkan.</p><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere",maxHeight:420,overflow:"auto",background:"#0d1426",padding:13,borderRadius:9,fontSize:12,lineHeight:1.6,color:"#e4e9f2"}}>{selected.skillMd}</pre>{selected.warnings.length>0&&<div style={{color:"#ffcf75",fontSize:12}}><b>Peringatan:</b><ul>{selected.warnings.map(w=><li key={w}>{w}</li>)}</ul></div>}</section>}
   <section style={{...panel,borderColor:"#705b30"}}><h3 style={{margin:"0 0 8px",color:"#f5bd4f"}}>Keamanan dan cara kerja</h3><ul style={{...muted,paddingLeft:20}}><li>ZIP diperiksa sebelum disimpan; jalur file berbahaya dan arsip terlalu besar ditolak.</li><li>Script, executable, dan kode tidak dijalankan. File kode hanya ditandai dan diabaikan.</li><li>Skill tersimpan di browser/perangkat ini, bukan otomatis tersinkron ke perangkat lain.</li><li>Skill aktif menjadi konteks instruksi untuk Super Brain; jangan impor skill yang tidak Anda percaya.</li><li>Jangan pernah memasukkan API key, password, atau rahasia ke dalam skill ZIP.</li></ul></section>
  </div>
  <input id="skill-zip-input" type="file" accept=".zip,application/zip" style={{display:"none"}} onChange={e=>{importZip(e.target.files?.[0]);e.currentTarget.value="";}}/>
 </main>;
}
