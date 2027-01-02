"use client";

import { useEffect, useRef, useState } from "react";

const voices = ["Kore","Puck","Charon","Aoede","Leda","Orus","Zephyr","Fenrir","Sadachbia","Algenib","Achernar","Gacrux"];

export default function AudioVideoStudio() {
  const [script,setScript]=useState("Halo teman-teman! Tau gak sih, Candi Borobudur dibangun pada abad ke-8 dan ke-9? Candi ini punya susunan tingkat yang menggambarkan perjalanan menuju pencerahan. Keren banget, ya!");
  const [scene,setScene]=useState("Ardi, karakter 3D kartun sinematik, berdiri di depan Candi Borobudur saat matahari pagi. Ardi menunjuk relief candi, berbicara dengan ekspresi lucu dan gerakan tangan alami. Kamera bergerak perlahan mendekat. Pertahankan desain karakter dari gambar referensi.");
  const [voice,setVoice]=useState("Kore");
  const [voiceStyle,setVoiceStyle]=useState("Narator laki-laki dewasa Indonesia, hangat, santai, lucu, ekspresif, artikulasi jelas, tempo sedang.");
  const [character,setCharacter]=useState("Ardi");
  const [duration,setDuration]=useState("30s");
  const [imageData,setImageData]=useState("");
  const [imageName,setImageName]=useState("");
  const [audioUrl,setAudioUrl]=useState("");
  const [videoUrl,setVideoUrl]=useState("");
  const [finalUrl,setFinalUrl]=useState("");
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const [error,setError]=useState("");
  const [audioBlob,setAudioBlob]=useState<Blob|null>(null);
  const [videoBlob,setVideoBlob]=useState<Blob|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const canvasRef=useRef<HTMLCanvasElement|null>(null);

  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);

  function chooseImage(file?:File) {
    if(!file)return;
    if(!["image/png","image/jpeg","image/webp"].includes(file.type)){setError("Gambar harus PNG, JPG, atau WebP.");return;}
    if(file.size>5*1024*1024){setError("Ukuran gambar maksimal 5 MB.");return;}
    const reader=new FileReader();
    reader.onload=()=>{setImageData(String(reader.result||""));setImageName(file.name);setError("");};
    reader.readAsDataURL(file);
  }

  async function createAudio() {
    const r=await fetch("/api/audio/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:script,voice,style:voiceStyle})});
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||"Pembuatan audio gagal.");
    const raw=atob(d.audioData);
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const blob=new Blob([bytes],{type:d.mimeType||"audio/wav"});
    setAudioBlob(blob);
    setAudioUrl(URL.createObjectURL(blob));
    return blob;
  }

  async function createVideo() {
    const r=await fetch("/api/animation/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({character,prompt:scene,duration,aspectRatio:"9:16",imageData})});
    const job=await r.json();
    if(!r.ok)throw new Error(job.error||"Tidak dapat memulai render video.");
    const deadline=Date.now()+12*60*1000;
    while(Date.now()<deadline) {
      const p=await fetch("/api/animation/status?id="+encodeURIComponent(job.id),{cache:"no-store"});
      const d=await p.json();
      if(!p.ok)throw new Error(d.error||"Gagal memeriksa render.");
      if(d.status==="completed"&&d.videoData) {
        const raw=atob(d.videoData);
        const bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        const blob=new Blob([bytes],{type:d.mimeType||"video/mp4"});
        setVideoBlob(blob);
        setVideoUrl(URL.createObjectURL(blob));
        return blob;
      }
      if(d.status==="failed"||d.status==="cancelled")throw new Error(d.error||"Render video gagal.");
      setStatus("Google sedang merender video…");
      await new Promise(resolve=>{timer.current=setTimeout(resolve,10000);});
    }
    throw new Error("Render masih berjalan lebih lama dari batas tunggu. Coba periksa lagi di halaman Animasi.");
  }

  async function renderCombined(audio:Blob,video:Blob,targetDuration:string) {
    const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mime)throw new Error("Browser ini belum mendukung render gabungan WebM. Buka aplikasi melalui Chrome terbaru.");
    const audioContext=new AudioContext();
    const audioBytes=await audio.arrayBuffer();
    const audioBuffer=await audioContext.decodeAudioData(audioBytes.slice(0));
    const requestedSeconds=Math.max(15,Math.min(90,parseInt(targetDuration,10)||30));
    const finalLength=Math.max(audioBuffer.length,Math.ceil(requestedSeconds*audioBuffer.sampleRate));
    const extendedBuffer=audioContext.createBuffer(audioBuffer.numberOfChannels,finalLength,audioBuffer.sampleRate);
    for(let channel=0;channel<audioBuffer.numberOfChannels;channel++) extendedBuffer.copyToChannel(audioBuffer.getChannelData(channel),channel);
    const source=audioContext.createBufferSource();
    source.buffer=extendedBuffer;
    const destination=audioContext.createMediaStreamDestination();
    source.connect(destination);
    const videoElement=document.createElement("video");
    videoElement.src=URL.createObjectURL(video);
    videoElement.muted=true;
    videoElement.loop=true;
    videoElement.playsInline=true;
    await new Promise<void>((resolve,reject)=>{videoElement.onloadedmetadata=()=>resolve();videoElement.onerror=()=>reject(new Error("Video hasil render tidak dapat dibaca browser."));});
    await videoElement.play();
    const canvas=canvasRef.current||document.createElement("canvas");
    canvas.width=720;canvas.height=1280;
    const ctx=canvas.getContext("2d");
    if(!ctx)throw new Error("Browser tidak mendukung canvas render.");
    let frame=0;
    const draw=()=>{ctx.drawImage(videoElement,0,0,canvas.width,canvas.height);frame=requestAnimationFrame(draw);};
    draw();
    const stream=canvas.captureStream(30);
    destination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
    const recorder=new MediaRecorder(stream,{mimeType:mime});
    const chunks:BlobPart[]=[];
    const finished=new Promise<Blob>((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onerror=()=>reject(new Error("Gagal merekam hasil gabungan."));
      recorder.onstop=()=>resolve(new Blob(chunks,{type:mime}));
    });
    recorder.start(1000);
    source.onended=()=>recorder.stop();
    source.start();
    setStatus("Menggabungkan suara dan video menjadi satu file…");
    const result=await finished;
    cancelAnimationFrame(frame);
    videoElement.pause();
    stream.getTracks().forEach(t=>t.stop());
    destination.stream.getTracks().forEach(t=>t.stop());
    URL.revokeObjectURL(videoElement.src);
    await audioContext.close();
    return result;
  }

  async function makeAll() {
    if(!script.trim()||!scene.trim()){setError("Isi naskah dan adegan terlebih dahulu.");return;}
    setBusy(true);setError("");setStatus("1/3 Membuat narasi suara…");
    setAudioUrl("");setVideoUrl("");setFinalUrl("");setAudioBlob(null);setVideoBlob(null);
    try {
      const audio=await createAudio();
      setStatus("2/3 Membuat dan merender video…");
      const video=await createVideo();
      setStatus("3/3 Menggabungkan audio + video…");
      const combined=await renderCombined(audio,video,duration);
      setFinalUrl(URL.createObjectURL(combined));
      setStatus("Selesai! Audio dan video sudah menjadi satu file.");
    } catch(e) {
      setError(e instanceof Error?e.message:"Proses produksi gagal.");
      setStatus("");
    } finally {setBusy(false);}
  }

  return <main style={{minHeight:"100vh",background:"#111116",color:"#f2f0f7",fontFamily:"DM Sans,Arial,sans-serif",padding:"20px 14px 60px"}}>
    <div style={{maxWidth:850,margin:"auto"}}>
      <nav style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:13}}><a href="/" style={nav}>← Dashboard</a><a href="/studio" style={nav}>Creative Studio</a><a href="/brain" style={nav}>Super Brain</a><a href="/animation" style={nav}>Animasi AI</a></nav>
      <p style={{color:"#c5aaff",fontSize:12,letterSpacing:2,fontWeight:800,marginTop:28}}>AI MONEY FACTORY · ONE-CLICK PRODUCTION</p>
      <h1 style={{fontSize:"clamp(30px,6vw,44px)",margin:"8px 0"}}>Audio + Video Studio</h1>
      <p style={{color:"#aaa6b6",lineHeight:1.6}}>Buat narasi, render adegan AI, lalu gabungkan otomatis menjadi satu video dengan suara.</p>
      <section style={panel}>
        <h2 style={h2}>1. Naskah audio</h2>
        <label style={label}>Teks yang akan dibacakan</label>
        <textarea value={script} onChange={e=>setScript(e.target.value)} rows={6} maxLength={8000} style={field}/>
        <div style={grid}>
          <div><label style={label}>Suara AI</label><select value={voice} onChange={e=>setVoice(e.target.value)} style={field}>{voices.map(v=><option key={v}>{v}</option>)}</select></div>
          <div><label style={label}>Karakter video</label><input value={character} onChange={e=>setCharacter(e.target.value)} style={field}/></div>
        </div>
        <label style={label}>Gaya narator</label><textarea value={voiceStyle} onChange={e=>setVoiceStyle(e.target.value)} rows={2} style={field}/>
      </section>
      <section style={panel}>
        <h2 style={h2}>2. Adegan video AI</h2>
        <label style={label}>Deskripsi adegan, gerakan, dan kamera</label>
        <textarea value={scene} onChange={e=>setScene(e.target.value)} rows={5} style={field}/>
        <label style={label}>Gambar referensi karakter (opsional)</label>
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>chooseImage(e.target.files?.[0])} style={field}/>
        {imageName&&<p style={muted}>Referensi: {imageName}</p>}
        <label style={label}>Durasi klip video</label>
        <select value={duration} onChange={e=>setDuration(e.target.value)} style={field}><option value="15s">15 detik</option><option value="30s">30 detik</option><option value="45s">45 detik</option><option value="60s">60 detik</option><option value="90s">90 detik</option></select>
        <p style={muted}>Video AI membuat klip visual hingga 15 detik, lalu mengulang klip untuk mencapai durasi akhir. Jika narasi lebih pendek, sisa durasi berupa video tanpa suara.</p>
      </section>
      <button disabled={busy||!script.trim()||!scene.trim()} onClick={makeAll} style={{...primary,opacity:busy?.65:1}}>{busy?"Sedang produksi…":"▶ BUAT AUDIO + RENDER VIDEO"}</button>
      {status&&<p style={{color:"#7045d8",lineHeight:1.6}}>{status}</p>}
      {error&&<p style={{color:"#ffb8c2",background:"#351c25",padding:12,borderRadius:9,lineHeight:1.5}}>{error}</p>}
      {finalUrl&&<section style={panel}><h2 style={h2}>Hasil akhir — satu file</h2><video controls playsInline src={finalUrl} style={{width:"100%",borderRadius:12,background:"#191922"}}/><a href={finalUrl} download="ai-money-factory-audio-video.webm" style={{...primary,display:"block",textAlign:"center",textDecoration:"none",marginTop:12}}>Unduh video gabungan</a><p style={muted}>Format hasil gabungan: WebM (audio dan video dalam satu file). Untuk MP4, konversi akhir dapat dilakukan di CapCut.</p></section>}
      {(audioUrl||videoUrl)&&<section style={panel}><h2 style={h2}>Pratinjau hasil per tahap</h2>{audioUrl&&<><p style={label}>Audio narasi</p><audio controls src={audioUrl} style={{width:"100%"}}/></>}{videoUrl&&<><p style={label}>Klip video</p><video controls playsInline src={videoUrl} style={{width:"100%",borderRadius:10}}/></>}</section>}
      <p style={muted}>Pembuatan audio dan video memakai kuota/kredit Google. Periksa biaya dan kuota API di akun Google AI Studio. Proses ini belum mengunggah atau mempublikasikan konten ke media sosial.</p>
      <canvas ref={canvasRef} width={720} height={1280} style={{display:"none"}}/>
    </div>
  </main>;
}

const panel:React.CSSProperties={background:"#1b1b24",border:"1px solid #30303b",borderRadius:15,padding:18,marginTop:16};
const h2:React.CSSProperties={fontSize:18,margin:"0 0 14px"};
const label:React.CSSProperties={display:"block",fontSize:13,color:"#c2bdcc",margin:"12px 0 6px"};
const field:React.CSSProperties={boxSizing:"border-box",width:"100%",padding:12,borderRadius:9,border:"1px solid #393744",background:"#191922",color:"#f2f0f7",fontSize:14};
const primary:React.CSSProperties={width:"100%",padding:16,border:0,borderRadius:12,background:"#7045d8",color:"#ffffff",fontWeight:800,fontSize:15,cursor:"pointer"};
const nav:React.CSSProperties={color:"#c5aaff",textDecoration:"none",fontWeight:700};
const muted:React.CSSProperties={fontSize:12,color:"#aaa6b6",lineHeight:1.6};
const grid:React.CSSProperties={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12};
