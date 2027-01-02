import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Safe operational status endpoint.
 * Reports only whether a provider key exists; never returns key values,
 * database URLs, account identifiers, or other secrets.
 */
export async function GET() {
  const providers = {
    gemini: Boolean(process.env.GEMINI_API_KEY),
    groq: Boolean(process.env.GROQ_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
  };

  return NextResponse.json(
    {
      app: "AI Money Factory",
      status: "ok",
      timestamp: new Date().toISOString(),
      ai: {
        configured: Object.values(providers).some(Boolean),
        providers,
      },
      phase: "foundation",
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
