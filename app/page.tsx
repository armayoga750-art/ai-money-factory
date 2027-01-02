const tools = [
  { icon: "✍️", title: "Buat Konten", desc: "Ide, naskah & caption", href: "/content", tone: "violet" },
  { icon: "🎬", title: "Audio + Video", desc: "Gabungkan suara dan video", href: "/render", tone: "blue" },
  { icon: "🧑‍🎨", title: "Studio Karakter", desc: "Buat karakter AI", href: "/studio", tone: "pink" },
  { icon: "🧠", title: "Super Brain", desc: "Pusat kendali AI", href: "/brain", tone: "amber" },
  { icon: "✨", title: "Animasi AI", desc: "Gerakkan karakter", href: "/animation", tone: "blue" },
  { icon: "✂️", title: "Motion & Edit", desc: "Atur gerakan & hasil", href: "/motion", tone: "green" },
  { icon: "🧩", title: "Plugin & Skills", desc: "Tambah kemampuan AI", href: "/plugins", tone: "pink" },
  { icon: "▶️", title: "YouTube Create", desc: "Alur konten YouTube", href: "/youtube-create", tone: "amber" }
];

export default function Home() {
  return <main className="mobile-home">
    <div className="mobile-app">
      <header className="appbar">
        <div className="app-brand"><span className="app-logo">✦</span><span>AI Money Factory<small>CREATIVE WORKSPACE</small></span></div>
        <a className="avatar-button" href="/brain" aria-label="Buka Super Brain">AI</a>
      </header>

      <section className="welcome-card">
        <div className="welcome-kicker">WORKSPACE KAMU</div>
        <h1>Halo! Mau bikin<br/><span>apa hari ini?</span></h1>
        <p>Semua alat kreatif AI dalam satu aplikasi.</p>
        <a className="start-button" href="/content">Mulai buat konten <span>→</span></a>
        <div className="welcome-decoration">✦</div>
      </section>

      <section className="quick-section">
        <div className="app-section-heading"><div><h2>Akses cepat</h2><p>Mulai dari fitur utama</p></div><span className="section-count">01 — 03</span></div>
        <div className="quick-grid">
          {tools.slice(0,3).map((item)=><a href={item.href} key={item.href} className="quick-card">
            <span className={"tool-icon "+item.tone}>{item.icon}</span><b>{item.title}</b><small>{item.desc}</small><span className="card-chevron">›</span>
          </a>)}
        </div>
      </section>

      <section className="all-tools-section">
        <div className="app-section-heading"><div><h2>Semua fitur</h2><p>Pilih alat yang kamu butuhkan</p></div><span className="section-count">08 FITUR</span></div>
        <div className="tools-grid">
          {tools.map((item)=><a href={item.href} key={item.href} className="tool-tile">
            <span className={"tool-icon "+item.tone}>{item.icon}</span><span className="tool-tile-copy"><b>{item.title}</b><small>{item.desc}</small></span><span className="tile-chevron">›</span>
          </a>)}
        </div>
      </section>

      <section className="approval-note"><span>✓</span><div><b>Kamu tetap pegang kendali</b><small>Periksa hasil konten sebelum diunduh atau dipublikasikan.</small></div></section>
      <div className="mobile-bottom-space"></div>
      <nav className="bottom-nav" aria-label="Navigasi utama">
        <a className="nav-active" href="/"><span>⌂</span><small>Beranda</small></a>
        <a href="/content"><span>✍</span><small>Konten</small></a>
        <a href="/studio"><span>✦</span><small>Studio</small></a>
        <a href="/brain"><span>◈</span><small>Super Brain</small></a>
      </nav>
    </div>
  </main>;
}
