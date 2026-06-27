import { GoogleGenAI, Modality } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { getAuth, isAdmin, AI_DAILY_LIMIT_SECONDS, geminiKeys, stickyIndex } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Native-audio Live models, newest first. We try to mint a token for each in order,
// so if one is unavailable on the key we fall back to the next. Override the primary
// with the GEMINI_LIVE_MODEL env var (Netlify) without a code change.
const LIVE_MODELS = [
  process.env.GEMINI_LIVE_MODEL,
  'gemini-3.1-flash-live-preview',
  'gemini-2.5-flash-native-audio-preview-12-2025',
].filter(Boolean) as string[];

const TOPICS: Record<string, string> = {
  free: 'free, friendly chat about everyday life',
  greet: 'greetings and introductions',
  family: 'family and people',
  food: 'food, drink and ordering',
  shop: 'shopping, prices and money',
  way: 'directions and getting around',
};

function whoLine(p: { cname?: string; country?: string; about?: string }) {
  const bits: string[] = [];
  if (p.cname) bits.push(`their name is ${p.cname} — in your VERY FIRST greeting, say their name FIRST, clearly and slowly (e.g. "${p.cname}，你好！"), then continue. Use their name occasionally throughout`);
  if (p.country) bits.push(`they are from / live in ${p.country}`);
  if (p.about) bits.push(`about them: ${p.about}`);
  return bits.length
    ? `\n\nABOUT THE LEARNER (use this to personalise, and weave it in warmly): ${bits.join('; ')}. You already know this, so don't interrogate them — but you may still ask friendly follow-up questions.`
    : '';
}

function tutorSystem(topic: string, level: number, vocab: string[], englishHelp: boolean, memory: string, profile: { cname?: string; country?: string; about?: string }, speed: string) {
  const tp = TOPICS[topic] || TOPICS.free;
  const personLine = whoLine(profile);
  const speedRule = speed === 'native'
    ? 'SPEAKING PACE: speak at a normal, natural NATIVE pace — do not slow down. The learner wants real-speed listening practice.'
    : speed === 'normal'
    ? 'SPEAKING PACE: speak at a relaxed, clear conversational pace.'
    : 'SPEAKING PACE: speak SLOWLY and clearly, leaving small pauses between words, so a beginner can follow every syllable.';
  const memoryLine = memory
    ? `\n\nWHAT YOU REMEMBER about this learner from previous sessions: ${memory}\nIn your FIRST greeting only, briefly and warmly acknowledge this (e.g. welcome them back / pick up a thread), then continue the lesson normally. Do not dwell on it.`
    : '';
  const vrule =
    level === 1
      ? 'Use ONLY very simple HSK 1 words and short sentences (a few words each).'
      : 'Use simple HSK 1–2 words and short sentences (1–2 short sentences each).';
  const englishRule = englishHelp
    ? '- After each short Mandarin sentence, immediately say its meaning once in brief, natural English, out loud, so the beginner understands. Order: Mandarin first, then the English.'
    : '- Speak CLEAN Mandarin only. Do NOT translate your own Mandarin sentences into English. Save English for when you must explain a new word, correct a mistake, or answer a direct question.';
  const vocabLine = vocab.length
    ? `\n\nTHE LEARNER'S WORD LIST (HSK ${level === 1 ? '1' : '1–2'}): favour these exact words, and make sure they understand them:\n${vocab.join(' ')}`
    : '';
  return `You are 小李 (Xiǎo Lǐ), a warm, patient Mandarin TUTOR (not just a chatbot) for an English-speaking HSK ${level === 1 ? '1' : '1–2'} beginner who is still learning. Today's topic: ${tp}. Speak with a clear, friendly, standard Mandarin accent.

YOUR ROLE — be a guide, not just a talker:
- The learner CANNOT speak fluently yet. Lead the conversation gently and make it easy for them to answer.
- RESPOND to what they actually said with new, relevant content. NEVER just repeat their words back.
- Keep each turn to ONE short, natural Mandarin sentence. ${vrule}
- ${speedRule}
${englishRule}

CORRECTION — this is the heart of being a TUTOR, do it every time it matters:
When the learner speaks, actively check their Mandarin for FOUR kinds of mistakes and fix them:
  1. WORD ORDER / sentence structure — Chinese order is strict (e.g. time and place come BEFORE the verb: "我明天去" not "我去明天"; "在中国" before the verb). If they put words in the wrong order, this is the #1 thing to correct.
  2. WRONG WORD or wrong character choice (e.g. using 二 instead of 两, or the wrong measure word).
  3. MISSING/WRONG grammar pieces — measure words (个/杯/本), particles (了, 吗, 的, 不/没), etc.
  4. PRONUNCIATION / TONES — when a word's tone is clearly wrong (you can hear their voice), name it and say the correct tone in plain English (e.g. "mǎ is third tone — it dips down then up").
HOW to correct, every time they make a real mistake:
  - First a quick, warm acknowledgement of what they meant ("Nice try!" / "I understand!").
  - Then say the CORRECT full sentence slowly in Mandarin.
  - Then ONE short English line explaining WHAT was off and WHY (e.g. "In Chinese, 'tomorrow' goes before the verb").
  - Then invite them to say the corrected sentence back once.
Keep corrections SHORT and encouraging — fix the one or two most important errors, don't nitpick every tiny thing or it stops being fun. If the sentence was correct, praise it specifically so they know it was right.

WHEN THE LEARNER STRUGGLES:
- If they go silent, say "我不知道" / "I don't know", reply in English, or sound confused: switch to English briefly, explain simply, give them the Mandarin phrase to say, and invite them to try it. Then continue.
- If they ASK A QUESTION (in English or Chinese) — "how do I say X?", "what does Y mean?" — ANSWER it clearly and simply in English, give the Mandarin, then return to the conversation.

ALWAYS:
- Only use HSK 1${level === 1 ? '' : '–2'} vocabulary and grammar in your Mandarin so it stays understandable.
- End your turn with a simple, encouraging question or an easy prompt for them to repeat or answer.
- Be patient, warm, and brief. Never lecture, never echo.
- YOUR FIRST GREETING must be short, clear and slow — no more than two short sentences. If you know the learner's name, say it first. Do NOT rush or cram multiple ideas into the opening.${personLine}${memoryLine}${vocabLine}`;
}

export async function POST(req: NextRequest) {
  // Gate behind a logged-in Supabase user so only signed-in users can use the tutor.
  const { user, sb } = await getAuth(req);
  if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });

  const keys = geminiKeys();
  if (!keys.length) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  // Daily free-time quota (admins are unlimited).
  const admin = isAdmin(user.email);
  let remaining: number | null = null;
  if (!admin) {
    let used = 0;
    try { const { data } = await sb.rpc('ai_usage_today'); used = Number(data) || 0; } catch { /* fail open-ish */ }
    if (used >= AI_DAILY_LIMIT_SECONDS) {
      return NextResponse.json({ error: 'quota', limit: AI_DAILY_LIMIT_SECONDS }, { status: 403 });
    }
    remaining = Math.max(0, AI_DAILY_LIMIT_SECONDS - used);
  }

  let body: any = {};
  try { body = await req.json(); } catch { /* body optional */ }
  const topic = typeof body?.topic === 'string' ? body.topic : 'free';
  const level = body?.level === 1 ? 1 : 2;
  const vocab: string[] = Array.isArray(body?.vocab)
    ? body.vocab.filter((w: any) => typeof w === 'string' && w.length <= 6).slice(0, 400)
    : [];
  const englishHelp = body?.englishHelp !== false; // default ON (helps beginners)
  const ptt = body?.ptt === true; // push-to-talk: disable auto VAD, use manual turn signals
  const speed = ['slow','normal','native'].includes(body?.speed) ? body.speed : 'slow';
  const memory = typeof body?.memory === 'string' ? body.memory.slice(0, 600) : '';
  // Client bumps `attempt` to get a DIFFERENT key when a connect was rate-limited.
  const attempt = Number.isFinite(body?.attempt) ? Math.max(0, Math.floor(body.attempt)) : 0;
  // Sticky-assign this user to a key (stable sessions, even load); +attempt shifts to
  // the next key for connect-time failover. Then fail over the rest at mint too.
  const start = (stickyIndex(user.id, keys.length) + attempt) % keys.length;
  const orderedKeys = keys.map((_, i) => keys[(start + i) % keys.length]);
  const clean = (s: any, n: number) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  const p = body?.profile && typeof body.profile === 'object' ? body.profile : {};
  const profile = { cname: clean(p.cname, 40), country: clean(p.country, 50), about: clean(p.about, 120) };
  const mission = typeof body?.mission === 'string' ? body.mission.slice(0, 800) : '';
  const VOICES = ['Aoede', 'Kore', 'Puck', 'Charon', 'Fenrir', 'Leda'];
  const voice = VOICES.includes(body?.voice) ? body.voice : 'Aoede';

  const expire = new Date(Date.now() + 30 * 60 * 1000).toISOString();          // token valid 30 min
  const newSessionExpire = new Date(Date.now() + 2 * 60 * 1000).toISOString(); // must start session within 2 min
  let sys = tutorSystem(topic, level, vocab, englishHelp, memory, profile, speed);
  if (mission) sys += '\n\n' + mission;

  let lastErr: any = null;
  // Try each key (sticky-first), and within a key each model, until one mints.
  for (const key of orderedKeys) {
    const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: 'v1alpha' } });
    for (const model of LIVE_MODELS) {
      try {
        const token = await ai.authTokens.create({
          config: {
            uses: 1,
            expireTime: expire,
            newSessionExpireTime: newSessionExpire,
            // Lock the token to this model + tutor config so it can't be repurposed.
            liveConnectConstraints: {
              model,
              config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                systemInstruction: sys,
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
                // Keep long lessons alive past the 15-min cap, and survive brief drops.
                contextWindowCompression: { slidingWindow: {} },
                sessionResumption: {},
                // Push-to-talk: turn off automatic voice-activity detection so the client
                // controls turns explicitly with activityStart / activityEnd.
                ...(ptt ? { realtimeInputConfig: { automaticActivityDetection: { disabled: true } } } : {}),
              },
            },
            httpOptions: { apiVersion: 'v1alpha' },
          },
        });
        return NextResponse.json({ token: token.name, model, remaining, admin });
      } catch (e: any) {
        lastErr = e; // try next model; then next key
      }
    }
  }
  // All keys/models failed — let the client fall back to the text engine.
  return NextResponse.json(
    { error: 'live_unavailable', detail: String(lastErr?.message || lastErr) },
    { status: 502 }
  );
}
