import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Provider = "gemini" | "claude" | "openai" | "openrouter" | "groq";
const MODULES = ["Konten AI","Desain AI","Marketing AI","Affiliate AI","Keuangan AI","Customer Service AI","Riset AI","Developer AI / Pengembang AI","Penerjemah AI","Otomatisasi AI","Motion & Editing AI"];

function getKey(provider: Provider) {
  const names: Record<Provider,string> = {gemini:"GEMINI_API_KEY",claude:"ANTHROPIC_API_KEY",openai:"OPENAI_API_KEY",openrouter:"OPENROUTER_API_KEY",groq:"GROQ_API_KEY"};
  return process.env[names[provider]];
}
function getModel(provider: Provider) {
  const defaults: Record<Provider,string> = {gemini:"gemini-3.5-flash-lite",claude:"claude-sonnet-4-5",openai:"gpt-4.1-mini",openrouter:"openai/gpt-4.1-mini",groq:"openai/gpt-oss-20b"};
  const names: Record<Provider,string> = {gemini:"GEMINI_MODEL",claude:"ANTHROPIC_MODEL",openai:"OPENAI_MODEL",openrouter:"OPENROUTER_MODEL",groq:"GROQ_MODEL"};
  return process.env[names[provider]] || defaults[provider];
}
async function callProvider(provider: Provider, key: string, prompt: string): Promise<string> {
  let response: Response;
  if (provider === "gemini") {
    response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
      method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
      body:JSON.stringify({model:getModel(provider),input:prompt})
    });
  } else if (provider === "claude") {
    response = await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",headers:{"Content-Type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01"},
      body:JSON.stringify({model:getModel(provider),max_tokens:4096,messages:[{role:"user",content:prompt}]})
    });
  } else {
    const base = provider === "openai" ? "https://api.openai.com/v1/chat/completions" : provider === "groq" ? "https://api.groq.com/openai/v1/chat/completions" : "https://openrouter.ai/api/v1/chat/completions";
    response = await fetch(base,{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,...(provider==="openrouter"?{"HTTP-Referer":process.env.APP_URL||"https://ai-money-factory-4l54.vercel.app","X-Title":"AI Money Factory"}:{})},
      body:JSON.stringify({model:getModel(provider),messages:[{role:"user",content:prompt}],temperature:0.3,response_format:{type:"json_object"}})
    });
  }
  const raw=await response.text();let data:any;
  try{data=JSON.parse(raw)}catch{throw new Error(provider+": balasan bukan JSON.");}
  if(!response.ok)throw new Error(provider+": "+(data?.error?.message||data?.message||"permintaan gagal").slice(0,240));
  let text="";
  if(provider==="gemini") text=(data.steps||[]).filter((s:any)=>s.type==="model_output").flatMap((s:any)=>s.content||[]).map((p:any)=>p.text||"").join("\n");
  else if(provider==="claude") text=(data.content||[]).filter((p:any)=>p.type==="text").map((p:any)=>p.text||"").join("\n");
  else text=data.choices?.[0]?.message?.content||"";
  if(!text)throw new Error(provider+": model tidak mengembalikan teks.");
  return text.trim().replace(/^\`\`\`(?:json)?\s*/i,"").replace(/\s*\`\`\`$/,"");
}

export async function POST(request: Request) {
  try {
    const body=await request.json();
    const message=String(body.message||"").trim().slice(0,12000);
    const history=Array.isArray(body.history)?body.history.slice(-8):[];
    const requested=String(body.provider||"auto").toLowerCase();
    if(!message)return NextResponse.json({error:"Tulis perintah untuk Super Brain."},{status:400});
    const allowed:Provider[]=["gemini","claude","openai","openrouter","groq"];
    if(requested!=="auto"&&!allowed.includes(requested as Provider))return NextResponse.json({error:"Penyedia AI tidak dikenal."},{status:400});
    const available=allowed.filter(p=>Boolean(getKey(p)));
    const order:Provider[]=requested==="auto"?[...available]:[requested as Provider,...available.filter(p=>p!==requested)];
    if(!order.length)return NextResponse.json({error:"Belum ada API key AI yang terpasang. Tambahkan GEMINI_API_KEY atau ANTHROPIC_API_KEY di Vercel."},{status:503});
    const prompt=[
      "Anda adalah SUPER BRAIN, pusat orkestrasi AI Money Factory. Pilih satu atau beberapa spesialis dari: "+MODULES.join("; ")+".",
      "Peran: Manager AI, Specialist AI, Memory AI (hanya konteks yang diberikan), Evaluator AI, Business AI, Safety Controller.",
      "Gunakan riwayat hanya sebagai konteks. Jangan mengaku menjalankan layanan, tool, edit media, membuat gambar/video, mengunggah, mengirim, membayar, mengubah akun, deploy atau mengeksekusi kode kecuali tool eksternal benar-benar dipanggil.",
      "Jika tugas membutuhkan layanan lain yang belum terhubung, sebutkan dengan jelas. Jangan mengarang hasil pencarian terkini.",
      "Tindakan publikasi, pengiriman, pembayaran, penghapusan, deploy, atau perubahan data harus meminta persetujuan eksplisit.",
      "Jawab ringkas namun tuntas dalam bahasa Indonesia. Periksa konsistensi dan kualitas hasil sebelum mengirim.",
      "Riwayat: "+JSON.stringify(history),
      "Perintah: "+message,
      "Kembalikan JSON valid saja: {\"module\":[\"nama modul\"],\"task_type\":\"jenis tugas\",\"result\":\"hasil utama\",\"quality_check\":\"pemeriksaan kualitas\",\"needs_external_integration\":false,\"missing_integrations\":[],\"requires_approval\":false,\"next_step\":\"langkah berikutnya\"}"
    ].join("\n");
    const errors:string[]=[];
    for(const provider of order){
      const key=getKey(provider);if(!key)continue;
      try{
        const output=await callProvider(provider,key,prompt);
        const parsed=JSON.parse(output);
        if(!parsed||typeof parsed.result!=="string"||!Array.isArray(parsed.module))throw new Error("format JSON keluaran tidak sesuai");
        return NextResponse.json({...parsed,provider_used:provider,model_used:getModel(provider),fallback_used:requested!=="auto"&&provider!==requested});
      }catch(e){errors.push(e instanceof Error?e.message:String(e));}
    }
    return NextResponse.json({error:"Semua penyedia AI yang tersedia gagal. "+errors.join(" | ")},{status:502});
  }catch{return NextResponse.json({error:"Terjadi kesalahan saat menjalankan Super Brain."},{status:500});}
}
