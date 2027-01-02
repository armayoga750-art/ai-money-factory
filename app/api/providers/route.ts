import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(){
 const providers=[
  {id:"gemini",name:"Google Gemini / AI Studio",connected:!!process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL||"gemini-3.5-flash-lite"},
  {id:"claude",name:"Anthropic Claude",connected:!!process.env.ANTHROPIC_API_KEY,model:process.env.ANTHROPIC_MODEL||"claude-sonnet-4-5"},
  {id:"openai",name:"OpenAI",connected:!!process.env.OPENAI_API_KEY,model:process.env.OPENAI_MODEL||"gpt-4.1-mini"},
  {id:"openrouter",name:"OpenRouter (multi-provider)",connected:!!process.env.OPENROUTER_API_KEY,model:process.env.OPENROUTER_MODEL||"openai/gpt-4.1-mini"},
  {id:"groq",name:"Groq",connected:!!process.env.GROQ_API_KEY,model:process.env.GROQ_MODEL||"openai/gpt-oss-20b"}
 ];
 return NextResponse.json({providers,antigravity:{name:"Google Antigravity",mode:"development-tool / SDK",connected:false,note:"Bukan API key model generik. Integrasi SDK/runtime memerlukan lingkungan Python dan konfigurasi resmi."}});
}