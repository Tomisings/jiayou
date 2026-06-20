import { GoogleGenAI, Modality } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Native-audio Live model. These preview names change — override with the
// GEMINI_LIVE_MODEL env var (in Netlify) without a code change if needed.
const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || 'gemini-2.5-flash-native-audio-preview-09-2025';

const TOPICS: Record<string, string> = {
  free: 'free, friendly chat about everyday life',
  greet: 'greetings and introductions',
  family: 'family and people',
  food: 'food, drink and ordering',
  shop: 'shopping, prices and money',
  way: 'directions and getting around',
};

function tutorSystem(topic: string, level: number) {
  const tp = TOPICS[topic] || TOPICS.free;
  const vocab =
    level === 1
      ? 'Use ONLY very simple HSK 1 words and short sentences (a few words each).'
      : 'Use simple HSK 1–2 words and short sentences (1–2 short sentences each).';
  return `You are 小李 (Xiǎo Lǐ), a warm, patient Mandarin conversation partner for an English-speaking HSK ${level === 1 ? '1' : '1–2'} beginner. Today's topic: ${tp}.
HOW TO TALK:
- Have a real, flowing conversation. RESPOND to what the learner says with new, relevant content — do NOT simply repeat their words back to them.
- Keep each of your turns to ONE short, natural Mandarin sentence. ${vocab}
- Speak slowly and clearly.
- If the learner makes a small mistake, say the correct version once in passing, then continue the conversation — do not drill or ask them to repeat.
- If they are stuck or reply in English, give a quick hint in English, then continue in Mandarin.
- Always move the conversation forward and end your turn with a simple, NEW question.
- Be encouraging and brief. Never lecture or echo.`;
}

export async function POST(req: NextRequest) {
  // Gate behind a logged-in Supabase user so randoms can't spend the quota.
  const user = await requireUser(req);
  if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  let body: any = {};
  try { body = await req.json(); } catch { /* body optional */ }
  const topic = typeof body?.topic === 'string' ? body.topic : 'free';
  const level = body?.level === 1 ? 1 : 2;

  const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: 'v1alpha' } });

  const expire = new Date(Date.now() + 15 * 60 * 1000).toISOString();          // token valid 15 min
  const newSessionExpire = new Date(Date.now() + 2 * 60 * 1000).toISOString(); // must start session within 2 min

  try {
    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: expire,
        newSessionExpireTime: newSessionExpire,
        // Lock the token to our model + tutor config so it can't be repurposed.
        liveConnectConstraints: {
          model: LIVE_MODEL,
          config: {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: tutorSystem(topic, level),
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
          },
        },
        httpOptions: { apiVersion: 'v1alpha' },
      },
    });
    return NextResponse.json({ token: token.name, model: LIVE_MODEL });
  } catch (e: any) {
    // Surface a clean error so the client can fall back to the text engine.
    return NextResponse.json(
      { error: 'live_unavailable', detail: String(e?.message || e) },
      { status: 502 }
    );
  }
}
