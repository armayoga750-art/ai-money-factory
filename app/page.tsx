const modules = [
  { icon: "✍", title: "Buat Konten", desc: "Ide, naskah, dan caption", href: "/content" },
  { icon: "🎬", title: "Audio & Video", desc: "Buat suara dan gabungkan video", href: "/render" },
  { icon: "🎨", title: "Studio Karakter", desc: "Buat dan kelola karakter", href: "/studio" },
  { icon: "🧠", title: "Super Brain", desc: "Pusat pengaturan AI", href: "/brain" },
  { icon: "✨", title: "Animasi AI", desc: "Ubah gambar menjadi animasi", href: "/animation" },
  { icon: "✂", title: "Motion & Editing", desc: "Atur gerakan dan hasil video", href: "/motion" },
  { icon: "🧩", title: "Plugin & Skills", desc: "Tambahkan kemampuan", href: "/plugins" },
  { icon: "▶", title: "YouTube Create", desc: "Buat konten YouTube", href: "/youtube-create" }
];

export default function Home() {
  return <main className="clean-home">
    <div className="clean-wrap">
      <header className="clean-header">
        <div className="clean-brand"><span>✦</span><b>AI Money Factory</b></div>
        <a href="/brain" className="settings-link">Pengaturan AI</a>
      </header>
      <section className="clean-intro">
        <p>WORKSPACE</p>
        <h1>Apa yang ingin<br/>kamu buat?</h1>
        <span>Pilih salah satu menu untuk mulai.</span>
      </section>
      <section className="clean-menu">
        <h2>Menu utama</h2>
        <div className="clean-list">
          {modules.map((item)=><a href={item.href} key={item.href} className="clean-item">
            <span className="clean-icon">{item.icon}</span>
            <span className="clean-copy"><b>{item.title}</b><small>{item.desc}</small></span>
            <span className="clean-arrow">›</span>
          </a>)}
        </div>
      </section>
      <footer className="clean-footer">AI MONEY FACTORY <span>•</span> CREATIVE WORKSPACE</footer>
    </div>
  </main>;
}
