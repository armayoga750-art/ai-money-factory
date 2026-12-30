# AI Money Factory

Studio web mobile-first untuk membuat tiga konsep video pendek dari satu tema.

## Fitur versi awal
- Form tema, gaya, platform, dan durasi.
- Menghasilkan tiga konsep video dengan hook, narasi, arahan adegan, prompt visual, caption, dan hashtag.
- Tombol salin untuk narasi, prompt, dan caption.
- Publikasi tetap menunggu persetujuan pengguna; versi ini belum mengunggah otomatis ke platform sosial.

## Menjalankan lokal
1. Instal Node.js 20 atau lebih baru.
2. Jalankan `npm install`.
3. Buat file `.env.local` dan isi `OPENAI_API_KEY=isi_api_key_anda`.
4. Jalankan `npm run dev`.
5. Buka http://localhost:3000.

## Deploy ke Vercel
1. Import repository ini ke Vercel.
2. Tambahkan Environment Variable `OPENAI_API_KEY` (wajib) dan `OPENAI_MODEL` (opsional).
3. Deploy. Setelah deployment, buka URL dari HP dan gunakan menu browser **Add to Home screen**.

**Penting:** GitHub menyimpan kode, bukan menjalankan aplikasi. Pembuatan konten AI membutuhkan OpenAI API key dan penggunaan API dapat dikenai biaya. Jangan pernah menyimpan API key di file frontend atau commit GitHub.
