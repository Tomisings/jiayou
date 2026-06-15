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
