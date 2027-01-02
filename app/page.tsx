const cards = [
  { icon: "✦", title: "Super Brain", href: "/brain", note: "Pusat kendali AI" },
  { icon: "▶", title: "Audio + Video", href: "/render", note: "Buat dan gabungkan" },
  { icon: "◉", title: "Creative Studio", href: "/studio", note: "Karakter dan ide" },
  { icon: "▣", title: "Content Studio", href: "/content", note: "Naskah dan konten" },
  { icon: "▷", title: "AI Animation", href: "/animation", note: "Render video AI" },
  { icon: "⌘", title: "Motion & Editing", href: "/motion", note: "Gerakan dan editing" },
  { icon: "＋", title: "Plugin & Skills", href: "/plugins", note: "Tambah kemampuan" },
  { icon: "↗", title: "YouTube Create", href: "/youtube-create", note: "Siapkan publikasi" }
];

export default function Home() {
  return <main className="home">
    <div className="home-wrap">
      <header className="home-header">
        <a href="/" className="home-brand"><span className="brand-mark">✦</span> AI MONEY FACTORY</a>
        <a className="brain-link" href="/brain">Super Brain <span>↗</span></a>
      </header>
      <section className="home-hero">
        <div className="eyebrow">AI CREATIVE WORKSPACE</div>
        <h1>Semua ide.<br/><span>Satu tempat.</span></h1>
        <p>Buat konten dengan bantuan AI.</p>
        <a href="/render" className="hero-cta">Mulai produksi <span>→</span></a>
      </section>
      <div className="section-heading"><h2>Workspace</h2><span>8 MODUL</span></div>
      <section className="module-grid">
        {cards.map(c=><a key={c.href} href={c.href} className="module-card">
          <span className="module-icon">{c.icon}</span>
          <span className="module-copy"><b>{c.title}</b><small>{c.note}</small></span>
          <span className="module-arrow">↗</span>
        </a>)}
      </section>
      <footer className="home-footer">AI MONEY FACTORY <span>•</span> YOUR AI WORKSPACE</footer>
    </div>
  </main>;
}
