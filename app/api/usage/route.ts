import { NextRequest, NextResponse } from 'next/server';
import { getAuth, isAdmin, AI_DAILY_LIMIT_SECONDS } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Client reports AI Tutor talk time in small increments; we add it to the user's
// daily total (server-clamped). Admins are unlimited and skip tracking.
export async function POST(req: NextRequest) {
  const { user, sb } = await getAuth(req);
  if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });
  if (isAdmin(user.email)) return NextResponse.json({ admin: true, remaining: null });

  let seconds = 0;
  try { const b = await req.json(); seconds = Math.max(0, Math.min(120, Math.floor(Number(b?.seconds) || 0))); } catch { /* ignore */ }

  let used = 0;
  try { const { data } = await sb.rpc('ai_usage_add', { delta: seconds }); used = Number(data) || 0; }
  catch { try { const { data } = await sb.rpc('ai_usage_today'); used = Number(data) || 0; } catch { /* ignore */ } }

  return NextResponse.json({ used, remaining: Math.max(0, AI_DAILY_LIMIT_SECONDS - used) });
}
