const cards = [\n  { title: "Plugin & Skill Manager", desc: "Impor skill ZIP milik Anda, tinjau isi, lalu aktifkan untuk menambah kemampuan Super Brain.", href: "/plugins", tag: "TAMBAH KEMAMPUAN", state: "ZIP skill importer" },
  { title: "Creative Studio", desc: "Cara termudah membuat video, karakter AI, audio narasi, serta bahan template Canva dan CapCut.", href: "/studio", tag: "MULAI DI SINI", state: "Panduan langkah demi langkah" },
  { title: "Super Brain", desc: "Pusat perintah untuk mengatur AI, menggabungkan hasil beberapa model, dan mengevaluasi pekerjaan.", href: "/brain", tag: "PUSAT KENDALI", state: "Aktif" },
  { title: "Content Studio", desc: "Buat 3 paket konten, susun naskah, prompt visual, caption, dan antrean persetujuan.", href: "/content", tag: "PRODUKSI KONTEN", state: "Aktif" },
  { title: "Motion & Editing", desc: "Susun gerakan karakter, ekspresi, kamera, pencahayaan, dan arahan editing.", href: "/motion", tag: "KREATIF", state: "Prompt AI" },
  { title: "AI Animation Studio", desc: "Render klip animasi melalui Google Video AI dengan gambar referensi karakter.", href: "/animation", tag: "VIDEO GENERATION", state: "Butuh API Google" },
  { title: "YouTube Create", desc: "Siapkan judul, deskripsi, tag, lalu lanjutkan editing dan upload melalui aplikasi Android.", href: "/youtube-create", tag: "PUBLISHING WORKFLOW", state: "Handoff Android" }
];
const roadmap = [
  ["Desain AI", "Membuat poster, materi visual, dan aset brand."],
  ["Marketing AI", "Strategi pemasaran, kampanye, dan copywriting."],
  ["Affiliate AI", "Riset produk, ide promosi, dan naskah affiliate."],
  ["Keuangan AI", "HPP, pencatatan, arus kas, dan laporan usaha."],
  ["Customer Service AI", "Alur jawaban pelanggan dan layanan."],
  ["Riset AI", "Pencarian, perbandingan, dan ringkasan sumber."],
  ["Developer AI", "Membangun, memeriksa, dan memperbaiki aplikasi."],
  ["Penerjemah AI", "Terjemahan dan penyesuaian gaya bahasa."],
  ["Otomatisasi AI", "Alur kerja dan tugas berulang."]
];
export default function Home() {
  return <main style={{minHeight:"100vh",background:"#0b1020",color:"#f5f6fb",fontFamily:"Arial,sans-serif",padding:"22px 15px 60px"}}>
    <div style={{maxWidth:1100,margin:"auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap",paddingBottom:18,borderBottom:"1px solid #27324b"}}>
        <div style={{fontWeight:900,fontSize:19,letterSpacing:1}}>✦ AI <span style={{color:"#f5bd4f"}}>MONEY FACTORY</span></div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><a href="/plugins" style={nav}>Plugin & Skill</a><a href="/studio" style={nav}>Creative Studio</a><a href="/brain" style={nav}>Super Brain</a><a href="/content" style={nav}>Content Studio</a></div>
      </header>
      <section style={{padding:"38px 0 26px"}}>
        <div style={{fontSize:12,letterSpacing:2,color:"#f5bd4f",fontWeight:800}}>ONE AI WORKSPACE · SATU APLIKASI</div>
        <h1 style={{fontSize:"clamp(34px,7vw,58px)",lineHeight:1.05,margin:"12px 0"}}>Semua alat AI.<br/><span style={{color:"#f5bd4f"}}>Satu pusat kendali.</span></h1>
        <p style={{color:"#aab4cc",maxWidth:700,lineHeight:1.7}}>Mulai dari Creative Studio untuk membuat video, karakter, audio, dan template dengan panduan sederhana. Super Brain menjadi pusat kendali untuk pekerjaan lintas AI.</p>
        <a href="/studio" style={{display:"inline-block",marginTop:10,padding:"14px 20px",borderRadius:10,background:"#f5bd4f",color:"#211707",fontWeight:900,textDecoration:"none"}}>Mulai membuat di Creative Studio →</a>
      </section>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:13}}>
        {cards.map(c=><a key={c.href} href={c.href} style={{display:"block",textDecoration:"none",color:"inherit",background:"#141c31",border:"1px solid #2b3650",borderRadius:16,padding:18}}>
          <div style={{fontSize:10,letterSpacing:1.3,color:"#f5bd4f",fontWeight:800}}>{c.tag}</div>
          <h2 style={{fontSize:21,margin:"12px 0 8px"}}>{c.title}</h2>
          <p style={{fontSize:13,lineHeight:1.6,color:"#aab4cc",minHeight:62}}>{c.desc}</p>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginTop:15,borderTop:"1px solid #2b3650",paddingTop:12}}>
            <span style={{fontSize:11,color:"#aab4cc"}}>{c.state}</span><b style={{color:"#f5bd4f"}}>Buka →</b>
          </div>
        </a>)}
      </section>
      <section style={{marginTop:28,background:"#10182a",border:"1px solid #27324b",borderRadius:16,padding:20}}>
        <div style={{fontSize:11,color:"#f5bd4f",letterSpacing:1.5,fontWeight:800}}>PETA PENGEMBANGAN</div>
        <h2 style={{margin:"8px 0"}}>Modul spesialis lainnya</h2>
        <p style={{fontSize:13,color:"#aab4cc",lineHeight:1.6}}>Semua modul ditampilkan dalam satu aplikasi. Modul berikut masih perlu dibangun dan diuji sebelum dinyatakan aktif; sementara ini perintah terkait dapat diarahkan melalui Super Brain.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:10,marginTop:14}}>
          {roadmap.map(([name,desc])=><a href="/brain" key={name} style={{textDecoration:"none",color:"inherit",padding:13,borderRadius:11,background:"#141c31",border:"1px solid #27324b"}}>
            <div style={{fontWeight:800}}>{name}</div><div style={{fontSize:12,color:"#aab4cc",lineHeight:1.5,marginTop:5}}>{desc}</div><div style={{fontSize:11,color:"#f5bd4f",marginTop:8}}>Akses lewat Super Brain ↗</div>
          </a>)}
        </div>
      </section>
      <footer style={{fontSize:12,color:"#78849e",lineHeight:1.7,marginTop:24}}>AI Money Factory · Satu dashboard untuk semua modul. Koneksi API ditampilkan berdasarkan konfigurasi; keberhasilan model tetap harus diuji saat digunakan. Pembuatan video Google dapat memakai kredit/biaya API. Publikasi eksternal tetap memerlukan tindakan dan persetujuan Anda.</footer>
    </div>
  </main>;
}
const nav:React.CSSProperties={color:"#f5bd4f",textDecoration:"none",padding:"9px 12px",border:"1px solid #35415c",borderRadius:9,fontSize:13,fontWeight:700};
