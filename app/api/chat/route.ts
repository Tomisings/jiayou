import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth'; // gate /api/chat behind a valid Supabase login

export const runtime = 'nodejs';          // edge also works; nodejs is simplest
export const dynamic = 'force-dynamic';

const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-latest'];

// Best-effort per-user rate limit (in-memory, per warm instance). Stops a single logged-in
// user from hammering the Gemini quota with rapid text calls. For a hard guarantee across
// all serverless instances, back this with Upstash/Redis (a TODO once traffic grows).
const RL = new Map<string, number[]>();
const RL_MAX = 40, RL_WINDOW = 60_000;
function rateLimited(id: string): boolean {
  const now = Date.now();
  const arr = (RL.get(id) || []).filter((t) => now - t < RL_WINDOW);
  if (arr.length >= RL_MAX) { RL.set(id, arr); return true; }
  arr.push(now); RL.set(id, arr);
  if (RL.size > 5000) RL.clear();   // crude memory guard
  return false;
}

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  // Require a valid Supabase login so randoms can't burn the Gemini quota.
  // The client sends the user's access token as `Authorization: Bearer <token>`.
  const user = await requireUser(req);
  if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });
  if (rateLimited(user.id)) return NextResponse.json({ error: 'rate', message: 'Too many requests — slow down a moment.' }, { status: 429 });

  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad request' }, { status: 400 }); }
  const { system, contents, maxTokens } = body || {};
  if (!Array.isArray(contents)) return NextResponse.json({ error: 'bad request' }, { status: 400 });
  // Cap output. Callers that need JSON (suggestions, grading) pass a bigger maxTokens.
  const outTokens = Math.min(2048, Math.max(64, Number(maxTokens) || 220));

  for (const m of MODELS) {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: system ? { parts: [{ text: String(system) }] } : undefined,
          contents: contents.slice(-12),                      // keep last 12 turns
          // thinkingBudget:0 stops 2.5 models from spending the output budget on hidden
          // "thinking" tokens — which was truncating our JSON responses.
          generationConfig: { maxOutputTokens: outTokens, temperature: 0.7, thinkingConfig: { thinkingBudget: 0 } },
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
