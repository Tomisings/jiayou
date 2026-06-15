import { NextRequest, NextResponse } from 'next/server';
// import { requireUser } from '@/lib/auth'; // enable to gate behind a Supabase login (Step 9)

export const runtime = 'nodejs';          // edge also works; nodejs is simplest
export const dynamic = 'force-dynamic';

const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-latest'];

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  // OPTIONAL but recommended once public: require a valid Supabase login so randoms
  // can't burn your Gemini quota. See Step 9. For a private group you may skip it.
  // const user = await requireUser(req); if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });

  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad request' }, { status: 400 }); }
  const { system, contents } = body || {};
  if (!Array.isArray(contents)) return NextResponse.json({ error: 'bad request' }, { status: 400 });

  for (const m of MODELS) {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: system ? { parts: [{ text: String(system) }] } : undefined,
          contents: contents.slice(-12),                      // keep last 12 turns
          generationConfig: { maxOutputTokens: 200, temperature: 0.7 },
        }),
      }
    );
    if (r.status === 404) continue;                            // try next model name
    if (!r.ok) return NextResponse.json({ error: 'upstream', status: r.status }, { status: 502 });
    const j = await r.json();
    const text =
      j?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || '';
    return NextResponse.json({ text });
  }
  return NextResponse.json({ error: 'no model available' }, { status: 502 });
}
