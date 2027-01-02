const primary = [
  { icon: "✦", title: "Buat Konten", desc: "Naskah dan ide video", href: "/content" },
  { icon: "▶", title: "Buat Audio + Video", desc: "Suara dan video dalam satu alur", href: "/render" },
  { icon: "◉", title: "Buat Karakter", desc: "Karakter dan gaya visual", href: "/studio" }
];
const more = [
  ["Super Brain", "/brain"], ["Animasi AI", "/animation"],
  ["Motion & Editing", "/motion"], ["Plugin & Skills", "/plugins"],
  ["YouTube Create", "/youtube-create"]
];
export default function Home() {
  return <main className="home">
    <div className="home-wrap">
      <header className="home-header">
        <a href="/" className="home-brand"><span className="brand-mark">✦</span> AI MONEY FACTORY</a>
        <span className="pill">Workspace AI</span>
      </header>
      <section className="home-hero">
        <div className="eyebrow">MULAI DI SINI</div>
        <h1>Bikin konten.<br/><span>Lebih mudah.</span></h1>
        <p>Pilih yang ingin kamu buat.</p>
      </section>
      <section className="module-grid simple-grid">
        {primary.map(c=><a key={c.href} href={c.href} className="module-card primary-module">
          <span className="module-icon">{c.icon}</span>
          <span className="module-copy"><b>{c.title}</b><small>{c.desc}</small></span>
          <span className="module-arrow">→</span>
        </a>)}
      </section>
      <section className="more-section">
        <h2>Fitur lainnya</h2>
        <div className="more-links">{more.map(([name,href])=><a key={href} href={href}>{name}<span>↗</span></a>)}</div>
      </section>
      <footer className="home-footer">AI MONEY FACTORY</footer>
    </div>
  </main>;
}
