import { createClient } from '@supabase/supabase-js';
import { NextRequest } from 'next/server';

// Verifies the caller's Supabase access token (sent as `Authorization: Bearer <token>`).
// Used to gate /api/chat so strangers can't burn the Gemini quota (Step 9). Optional for
// a private group — enable by uncommenting the requireUser lines in app/api/chat/route.ts
// and having the client send the token (see CLAUDE.md Step 9).
export async function requireUser(req: NextRequest) {
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  if (!token) return null;
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data } = await sb.auth.getUser(token);
  return data.user ?? null;
}

// Like requireUser, but also returns a Supabase client that carries the user's JWT,
// so SECURITY DEFINER RPCs (auth.uid()) run as that user — used for usage tracking.
export async function getAuth(req: NextRequest) {
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '');
  if (!token) return { user: null as any, sb: null as any };
  const sb = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } }
  );
  const { data } = await sb.auth.getUser(token);
  return { user: data.user ?? null, sb };
}

// Admin emails get unlimited AI Tutor use. Configure ADMIN_EMAILS (comma-separated)
// in env; defaults to the project owner.
export function isAdmin(email?: string | null) {
  const list = (process.env.ADMIN_EMAILS || 'todukoya704@gmail.com')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return !!email && list.includes(email.toLowerCase());
}

export const AI_DAILY_LIMIT_SECONDS = Number(process.env.AI_DAILY_LIMIT_SECONDS || 600); // 10 minutes/day free

// All Gemini Live keys (one per Google Cloud project) for rotation + failover.
// Add GEMINI_API_KEY_2 / _3 / _4 in env to spread load across free-tier projects.
export function geminiKeys(): string[] {
  return [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
  ].filter(Boolean) as string[];
}

// Stable hash so a given user sticks to the same key (stable sessions, even load).
export function stickyIndex(id: string, n: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return n > 0 ? Math.abs(h) % n : 0;
}
