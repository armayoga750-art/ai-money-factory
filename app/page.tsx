"use client";

const modules = [
  { number: "01", icon: "🧠", title: "Super Brain", desc: "Periksa koneksi dan pilih mesin AI", href: "/brain" },
  { number: "02", icon: "🧩", title: "Plugin & Skills", desc: "Tambahkan skill opsional sebelum produksi", href: "/plugins" },
  { number: "03", icon: "✍️", title: "Buat Konten", desc: "Buat 3 konsep, naskah, dan caption", href: "/content" },
  { number: "04", icon: "🎨", title: "Studio Karakter", desc: "Buat atau pilih karakter utama", href: "/studio" },
  { number: "05", icon: "✂️", title: "Motion & Editing", desc: "Susun gerakan dan arahan visual", href: "/motion" },
  { number: "06", icon: "✨", title: "Animasi AI", desc: "Buat klip animasi dari prompt dan referensi", href: "/animation" },
  { number: "07", icon: "🎬", title: "Audio & Video", desc: "Buat narasi suara dan gabungkan hasil", href: "/render" },
  { number: "08", icon: "▶️", title: "YouTube Create", desc: "Siapkan metadata dan lanjutkan publikasi", href: "/youtube-create" }
];

export default function Home() {
  return <main className="clean-home">
    <div className="clean-wrap">
      <header className="clean-header">
        <div className="clean-brand"><span>✦</span><b>AI Money Factory</b></div>
        <a href="/brain" className="settings-link">Cek koneksi AI</a>
      </header>
      <section className="clean-intro">
        <p>WORKSPACE</p>
        <h1>Mulai produksi<br/>konten AI</h1>
        <span>Ikuti urutan dari 01 sampai 08. Kamu bisa melewati Plugin & Skills jika tidak diperlukan.</span>
      </section>
      <section className="clean-menu">
        <h2>Alur kerja produksi</h2>
        <div className="clean-list">
          {modules.map((item)=><a href={item.href} key={item.href} className="clean-item">
            <span className="clean-step">{item.number}</span>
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
