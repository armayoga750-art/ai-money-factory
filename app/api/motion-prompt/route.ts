import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const character = String(body.character || "Karakter utama").slice(0,100);
    const motion = String(body.motion || "Berjalan").slice(0,160);
    const style = String(body.style || "3D cinematic").slice(0,160);
    const scene = String(body.scene || "").slice(0,3000);
    const editing = Array.isArray(body.editing) ? body.editing.map(String).slice(0,40) : [];
    if (!scene.trim()) return NextResponse.json({error:"Isi deskripsi adegan terlebih dahulu."},{status:400});
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({error:"GEMINI_API_KEY belum tersedia di pengaturan hosting."},{status:503});
    const prompt = [
      "Anda adalah sutradara animasi, koreografer gerak, sinematografer, dan editor video profesional.",
      "Buat satu prompt produksi video yang rinci, siap ditempel ke layanan generasi video/animasi eksternal.",
      "Karakter: "+character,
      "Gerakan utama: "+motion,
      "Gaya visual: "+style,
      "Adegan: "+scene,
      "Pilihan editing: "+editing.join(", "),
      "Wajib uraikan: pose awal, urutan gerak per fase, perpindahan berat badan, keseimbangan, gerak sekunder, ekspresi wajah, arah pandangan, gerak jari/tangan, kontak dengan objek/lantai, kamera, pencahayaan, kontinuitas bentuk karakter, dan negative prompt.",
      "Gerakan harus punya anatomi dan fisika yang masuk akal. Untuk bernapas jelaskan gerak dada/bahu halus; untuk berjalan/berlari jelaskan siklus langkah dan ayunan tangan; untuk bicara jelaskan lip-sync fonem dan ekspresi.",
      "Jangan mengklaim hasil video sudah dibuat. Berikan prompt terstruktur dalam bahasa Inggris agar kompatibel dengan generator video, lalu catatan penggunaan singkat dalam bahasa Indonesia.",
      "Jangan mengubah identitas, wajah, kostum, proporsi, atau desain karakter referensi."
    ].join("\n");
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
      method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
      body:JSON.stringify({model:process.env.GEMINI_MODEL||"gemini-3.5-flash-lite",input:prompt})
    });
    const raw=await response.text();let data:any;
    try{data=JSON.parse(raw)}catch{return NextResponse.json({error:"Balasan AI tidak dapat dibaca."},{status:502})}
    if(!response.ok)return NextResponse.json({error:data?.error?.message||"Layanan AI gagal."},{status:response.status});
    const output=(data.steps||[]).filter((s:any)=>s.type==="model_output").flatMap((s:any)=>s.content||[]).map((p:any)=>p.text||"").join("\n");
    if(!output)return NextResponse.json({error:"AI tidak mengembalikan prompt."},{status:502});
    return NextResponse.json({prompt:output});
  } catch {
    return NextResponse.json({error:"Terjadi kesalahan saat menyusun prompt."},{status:500});
  }
}
