# BUILD TASK — Add "AI Talk" (live voice tutor) to JiaYou

Paste this whole file to your code builder. It has three parts:
**A) Backend + which API to use**, **B) Menu/dashboard integration**, **C) the complete AI Talk screen (UI is already designed for you — do not redesign it, just integrate and wire it).**

The look we want is the **Gemini app "Live" voice experience**: a full‑screen dark screen, an ambient glow that reacts to the conversation, a glowing orb that pulses with the voice, the assistant's words revealed as large text at the top, the user's last sentence in a caption bubble, a "Tap to interrupt" control, and a bottom bar with **mute mic / end / captions**. Build exactly that, using the UI in Part C.

---

## A) Which API + how to wire it (do this, don't improvise)

**Use the Gemini *Live API* (native audio, real‑time, interruptible).** That is what produces the "Gemini app" effect — streaming voice in and out over a WebSocket, with barge‑in. A normal `generateContent` request **cannot** do this.

- **Use the Google AI Studio Gemini API (Developer API), NOT Vertex AI.** Reason: this project already has a single `GEMINI_API_KEY` (AI Studio) and is hosted on Vercel; the AI Studio Live API + **ephemeral tokens** is the simplest secure path for a browser client. Vertex AI Live also works but requires GCP service‑account OAuth and more setup — only switch to Vertex if you later standardize on Google Cloud.
- **SDK:** `npm i @google/genai` (the unified Google GenAI SDK; it has `ai.live.connect(...)` and ephemeral tokens).
- **Model:** a Live native‑audio model, e.g. `gemini-2.5-flash-native-audio-preview-09-2025` (fall back to `gemini-2.0-flash-live-001` if the first is unavailable). **Check the current Live model name in the Gemini API docs before shipping — these names change.**

### Security model (critical — keep the key on the server)
Never put `GEMINI_API_KEY` in the browser. The browser must connect to Live using a **short‑lived ephemeral token** minted by our server.

**1. Server route — mint an ephemeral token.** Create `app/api/live-token/route.ts`:

```ts
import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-09-2025'; // verify current name

export async function POST(req: NextRequest) {
  // RECOMMENDED: require a logged-in Supabase user before minting a token,
  // so randoms can't spend our quota. (Reuse the requireUser() helper from CLAUDE.md.)
  // const user = await requireUser(req); if (!user) return NextResponse.json({error:'auth'},{status:401});

  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  const ai = new GoogleGenAI({ apiKey: key });
  const expire = new Date(Date.now() + 15 * 60 * 1000).toISOString();   // 15 min
  const newSessionExpire = new Date(Date.now() + 2 * 60 * 1000).toISOString(); // must start within 2 min
  const token = await ai.authTokens.create({
    config: {
      uses: 1,
      expireTime: expire,
      newSessionExpireTime: newSessionExpire,
      // lock the token to our model + tutor config so it can't be repurposed:
      liveConnectConstraints: {
        model: LIVE_MODEL,
        config: {
          responseModalities: ['AUDIO'],
          // word-by-word captions for both sides:
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: TUTOR_SYSTEM,
          // a calm, clear voice; pick any prebuilt voice you like:
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
        },
      },
      httpOptions: { apiVersion: 'v1alpha' },
    },
  });
  return NextResponse.json({ token: token.name, model: LIVE_MODEL });
}

const TUTOR_SYSTEM = `You are 小李 (Xiǎo Lǐ), a warm, patient Mandarin conversation tutor for an English-speaking HSK 1–2 beginner.
RULES:
- Speak mostly simple Mandarin using HSK 1–2 vocabulary; keep each turn short (1–2 sentences).
- Speak slowly and clearly. If the learner is stuck or replies in English, gently help in English, then return to Mandarin.
- If the learner makes a mistake, say the corrected sentence once, then continue naturally.
- Always keep the conversation going by ending on a simple question.
- Be encouraging. Never lecture.`;
```

**2. Client connection (inside the AI Talk screen, see Part C wiring):** fetch the token, then connect Live and stream audio:

```js
import { GoogleGenAI, Modality } from '@google/genai';

async function connectLive() {
  const r = await fetch('/api/live-token', { method: 'POST' /*, headers: { Authorization: 'Bearer '+sessionToken }*/ });
  const { token, model } = await r.json();
  const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: 'v1alpha' } });

  const session = await ai.live.connect({
    model,
    callbacks: {
      onopen:   () => AITalk.setState('listening'),
      onmessage: (msg) => {
        const sc = msg.serverContent;
        // assistant audio chunks (base64 PCM @24kHz) -> queue to playback (see audio helper)
        const audio = msg.data || sc?.modelTurn?.parts?.find(p => p.inlineData)?.inlineData?.data;
        if (audio) { AITalk.setState('speaking'); playPCM24k(audio); }
        // live captions:
        if (sc?.outputTranscription?.text) AITalk.caption('ai',   sc.outputTranscription.text, true);
        if (sc?.inputTranscription?.text)  AITalk.caption('user', sc.inputTranscription.text,  true);
        if (sc?.turnComplete) AITalk.caption('ai', '', false);     // finalize current AI line
        if (sc?.interrupted)  { stopPlayback(); AITalk.setState('listening'); } // barge-in
      },
      onerror: (e) => AITalk.error('Connection error'),
      onclose: ()  => AITalk.setState('idle'),
    },
    config: { responseModalities: [Modality.AUDIO] }, // model/system/transcription already locked by the token
  });
  return session;
}
```

**3. Audio in/out (this is the fiddly part — implement carefully):**
- **Mic capture:** `getUserMedia({audio:true})` → an `AudioWorklet` (or `ScriptProcessorNode`) reads Float32 frames → **downsample to 16 kHz mono, convert to 16‑bit PCM, base64‑encode** → send each chunk:
  `session.sendRealtimeInput({ audio: { data: base64Pcm16, mimeType: 'audio/pcm;rate=16000' } });`
  Feed the same mic level to the orb: `AITalk.setLevel(rms);` while listening.
- **Playback:** incoming `msg.data` is **base64 PCM 16‑bit @ 24 kHz mono** → decode to Float32 → push into a small scheduler/queue on a single `AudioContext` so chunks play gapless. While playing, feed output amplitude to `AITalk.setLevel(rms)` and keep state `'speaking'`.
- **Interrupt / barge‑in:** when the user taps the orb/"Tap to interrupt" **or** the server sends `interrupted`, stop playback immediately and `session.sendRealtimeInput` keeps flowing (the model handles turn-taking). Native‑audio models support natural interruption.
> If you get stuck on the raw audio plumbing, copy Google's official **"Live API – Web" starter** (AudioWorklet recorder + PCM player) and keep our UI from Part C on top of it. Do not change the UI.

**4. FALLBACK (only if true Live audio is too hard to finish): keep the exact same UI from Part C**, but drive it with a turn-based loop: browser `SpeechRecognition` (zh‑CN) for the user's voice → POST text to the existing `/api/chat` → speak the reply with the existing TTS/audio. It will look identical (orb + captions) but won't be interruptible. Ship Live if you can; this is the safety net.

---

## B) Add "AI Talk" to the menu and the dashboard

This app is a single‑page app with a sidebar `NAV` array, view `<section>`s, a `go(view)` router, an `I` icon map, and a Profile settings store `S.settings`. Integrate like the existing items:

1. **Icon** — add to the `I` map:
   ```js
   talk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a7 7 0 0 1 7 7c0 2.4-1.3 4-3 5v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2c-1.7-1-3-2.6-3-5a7 7 0 0 1 7-7z"/><path d="M9.5 21h5"/></svg>',
   ```
2. **Sidebar nav** — add an entry to `NAV` (put it right after Practice):
   ```js
   ['aitalk','AI Talk','talk'],
   ```
3. **Dashboard card** — on the home/dashboard view add a prominent card that opens it. Place it near the top of `#v-home`:
   ```html
   <button class="aitalk-cta" onclick="go('aitalk')">
     <span class="aitalk-cta-dot"></span>
     <span class="aitalk-cta-txt"><b>AI Talk</b><small>Live voice chat with your Mandarin tutor — speak, get corrected, keep going.</small></span>
     <span class="aitalk-cta-go">Start →</span>
   </button>
   ```
   ```css
   .aitalk-cta{width:100%;display:flex;align-items:center;gap:14px;text-align:left;padding:16px 18px;margin:0 0 16px;border-radius:18px;border:1px solid var(--line);
     background:linear-gradient(110deg,#0e1622 0%,#13241f 60%,#0e1622 100%);color:#fff;box-shadow:var(--sh)}
   .aitalk-cta-dot{width:34px;height:34px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#bfe3c6,#6aa8ff 55%,#9b8cff);box-shadow:0 0 16px rgba(120,180,255,.6);animation:aitalkPulse 2.4s ease-in-out infinite}
   .aitalk-cta-txt{display:flex;flex-direction:column;gap:2px;flex:1}.aitalk-cta-txt small{color:#aeb6c2;font-size:12.5px}
   .aitalk-cta-go{font-weight:700;font-size:13.5px;opacity:.9}
   @keyframes aitalkPulse{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.12);opacity:1}}
   ```
4. **Router** — in `go(view)`, when `view==='aitalk'` open the full‑screen experience and start a session: `AITalk.open()`. When leaving it, call `AITalk.close()` (and end the Live session + release the mic). The existing `go()` already stops other audio — also stop AI Talk there.

---

## C) The AI Talk screen — USE THIS UI EXACTLY (already designed)

Add this view/markup, CSS, and the `AITalk` controller. **Do not redesign it.** Your only job is to call its hooks from the Live session (Part A wiring): `AITalk.open()`, `AITalk.close()`, `AITalk.setState(...)`, `AITalk.caption(role,text,partial)`, `AITalk.setLevel(0..1)`, and read `AITalk.onMicToggle / AITalk.onEnd`.

### Markup — add a full-screen view
```html
<section class="view aitalk" id="v-aitalk">
  <canvas id="atOrb" class="at-orb"></canvas>
  <div class="at-glow" id="atGlow"></div>

  <div class="at-top">
    <button class="at-icbtn" id="atBack" aria-label="Back">✕</button>
    <div class="at-status" id="atStatus">Connecting…</div>
    <button class="at-icbtn" id="atCapToggle" aria-label="Captions">🅰</button>
  </div>

  <!-- assistant speech, revealed large at the top -->
  <div class="at-ai" id="atAi"></div>

  <!-- user's last utterance + interrupt control -->
  <div class="at-bottom">
    <button class="at-interrupt" id="atInterrupt" hidden>Tap to interrupt</button>
    <div class="at-user" id="atUser" hidden></div>
    <div class="at-controls">
      <button class="at-ctrl" id="atMic" aria-label="Mute mic"><span>🎤</span></button>
      <button class="at-ctrl at-end" id="atEnd" aria-label="End">✕</button>
    </div>
  </div>
</section>
```
> Replace the emoji glyphs with the app's inline SVG icons (`I.mic`, `I.x`, a captions icon) to match the rest of the UI.

### CSS — the Gemini‑Live look (dark, immersive, reactive)
```css
.view.aitalk{position:fixed;inset:0;z-index:80;display:none;flex-direction:column;
  background:#07090c;color:#fff;overflow:hidden;font-family:'Inter','Noto Sans SC',system-ui,sans-serif}
.view.aitalk.on{display:flex}
/* ambient glow that breathes and shifts colour by state */
.at-glow{position:absolute;inset:-30% -10% auto -10%;height:80%;filter:blur(70px);opacity:.5;pointer-events:none;
  background:radial-gradient(60% 60% at 50% 0%,var(--at-c,#3a7d5a) 0%,transparent 70%);transition:opacity .6s, background .6s}
.at-orb{position:absolute;left:50%;bottom:88px;transform:translateX(-50%);width:220px;height:220px;pointer-events:none}
.at-top{position:relative;display:flex;align-items:center;justify-content:space-between;padding:16px 16px;z-index:2}
.at-icbtn{width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;font-size:16px;backdrop-filter:blur(8px)}
.at-status{font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:#9aa3b2}
.at-ai{position:relative;z-index:2;padding:22px 26px 0;font-size:26px;line-height:1.32;font-weight:600;max-width:680px;margin:0 auto;text-align:left;
  /* upcoming words dim, spoken words bright (set via JS spans) */}
.at-ai .dim{color:#5b6472}
.at-bottom{margin-top:auto;position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:14px;padding:0 18px 26px}
.at-interrupt{align-self:center;border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#e9edf3;font-size:13px;font-weight:600;padding:9px 16px;backdrop-filter:blur(8px)}
.at-user{max-width:640px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:14px 18px;font-size:16px;font-style:italic;color:#dbe1ea;line-height:1.4}
.at-controls{display:flex;align-items:center;gap:40px;margin-top:6px}
.at-ctrl{width:62px;height:62px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;transition:.15s}
.at-ctrl:active{transform:scale(.94)}
.at-ctrl.muted{background:#d43e3e}
.at-end{background:#e5484d}
@media(max-width:520px){ .at-ai{font-size:22px} .at-orb{width:180px;height:180px;bottom:96px} }
```

### Controller — drop this `AITalk` object in (vanilla, framework‑free)
```js
const AITalk = {
  state:'idle', level:0, _smooth:0, raf:null, ctx:null, _aiWords:[], _aiSpoken:0,
  // STATE → glow colour (matches the Gemini vibe; on-brand greens + cool blue)
  COLORS:{ idle:'#2b3340', connecting:'#3a4a6a', listening:'#3766b8', thinking:'#6b5bb0', speaking:'#2f8f5e' },

  open(){ const v=document.getElementById('v-aitalk'); document.querySelectorAll('.view').forEach(x=>x.classList.remove('on')); v.classList.add('on');
    this._bind(); this._startOrb(); this.setState('connecting');
    if (typeof connectLive==='function') connectLive().then(s=>{this.session=s;}).catch(()=>this.error('Could not connect'));
  },
  close(){ this.setState('idle'); cancelAnimationFrame(this.raf); this.raf=null;
    try{ this.session && this.session.close && this.session.close(); }catch(e){}
    try{ this.stream && this.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
    const v=document.getElementById('v-aitalk'); if(v) v.classList.remove('on');
    if (typeof go==='function') go('home'); // return to dashboard
  },
  setState(s){ this.state=s; const g=document.getElementById('atGlow'); if(g) g.style.setProperty('--at-c', this.COLORS[s]||this.COLORS.idle);
    const st=document.getElementById('atStatus'); if(st) st.textContent={idle:'Tap to start',connecting:'Connecting…',listening:'Listening',thinking:'Thinking…',speaking:'Speaking'}[s]||'';
    const interrupt=document.getElementById('atInterrupt'); if(interrupt) interrupt.hidden = (s!=='speaking');
    if(g) g.style.opacity = (s==='idle')?'.25':'.55';
  },
  setLevel(v){ this.level=Math.max(0,Math.min(1,v||0)); },           // feed mic level (listening) or output level (speaking)
  // captions: role 'ai' shows large word-by-word at top; 'user' shows the bubble. partial=true while streaming.
  caption(role,text,partial){
    if(role==='ai'){ const el=document.getElementById('atAi');
      if(!text){ this._aiWords=[]; this._aiSpoken=0; return; }            // turnComplete -> reset for next line
      // append streamed text; render spoken (bright) vs upcoming (dim) by simple progressive reveal
      el.innerHTML = `<span>${this._esc(text)}</span>`;
    } else { const el=document.getElementById('atUser'); el.hidden=!text; el.textContent=text||''; }
  },
  error(m){ this.setState('idle'); const st=document.getElementById('atStatus'); if(st) st.textContent=m; },
  _esc(s){ return (s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); },
  _bind(){
    const end=document.getElementById('atEnd'), back=document.getElementById('atBack'), mic=document.getElementById('atMic'),
          interrupt=document.getElementById('atInterrupt'), cap=document.getElementById('atCapToggle'), orb=document.getElementById('atOrb');
    const close=()=>{ this.onEnd && this.onEnd(); this.close(); };
    end.onclick=close; back.onclick=close;
    mic.onclick=()=>{ this.muted=!this.muted; mic.classList.toggle('muted',this.muted); this.onMicToggle && this.onMicToggle(this.muted); };
    const interruptFn=()=>{ this.onInterrupt && this.onInterrupt(); this.setState('listening'); };
    interrupt.onclick=interruptFn; orb.onclick=()=>{ if(this.state==='speaking') interruptFn(); };
    cap.onclick=()=>{ document.getElementById('atAi').classList.toggle('hide'); };
  },
  // --- reactive orb: a soft multi-colour blob that pulses with this.level + gentle idle motion ---
  _startOrb(){ const c=document.getElementById('atOrb'); if(!c) return; const x=c.getContext('2d'); const DPR=Math.min(2,devicePixelRatio||1);
    const size=()=>{ c.width=c.clientWidth*DPR; c.height=c.clientHeight*DPR; }; size(); addEventListener('resize',size);
    const t0=performance.now();
    const draw=(now)=>{ const t=(now-t0)/1000; this._smooth += (this.level-this._smooth)*0.18;
      const w=c.width,h=c.height,cx=w/2,cy=h/2; x.clearRect(0,0,w,h);
      const base=Math.min(w,h)*0.30; const amp=base*(0.18+this._smooth*0.55);
      const wob=Math.sin(t*1.7)*0.5+Math.sin(t*2.9+1)*0.5;
      const col=this.COLORS[this.state]||this.COLORS.idle;
      // outer halo
      let g=x.createRadialGradient(cx,cy,base*0.2,cx,cy,base+amp*1.8);
      g.addColorStop(0, this._hex(col,0.9)); g.addColorStop(0.5,this._hex('#6aa8ff',0.28)); g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g; x.beginPath(); x.arc(cx,cy,base+amp*1.8+wob*4*DPR,0,7); x.fill();
      // core blob (multi-colour, gemini-like)
      let core=x.createRadialGradient(cx-base*0.2,cy-base*0.2,2,cx,cy,base+amp);
      core.addColorStop(0,'#eaf6ee'); core.addColorStop(0.4,this._hex(col,1)); core.addColorStop(0.8,this._hex('#9b8cff',0.85)); core.addColorStop(1,this._hex('#6aa8ff',0.6));
      x.fillStyle=core; x.beginPath(); x.arc(cx,cy,base*0.78+amp+wob*3*DPR,0,7); x.fill();
      this.raf=requestAnimationFrame(draw); };
    this.raf=requestAnimationFrame(draw);
  },
  _hex(h,a){ const n=parseInt(h.slice(1),16); return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; },
  // hooks the Live wiring sets:
  onEnd:null, onMicToggle:null, onInterrupt:null, session:null, stream:null, muted:false,
};
```

### How the Live session drives the UI (the contract)
- On connect open → `AITalk.setState('listening')`.
- While the **user** speaks → feed mic RMS to `AITalk.setLevel(rms)`; show `AITalk.caption('user', partialText, true)`.
- When the **model** starts returning audio → `AITalk.setState('speaking')`, feed output RMS to `setLevel`, stream `AITalk.caption('ai', text, true)`; on `turnComplete` call `AITalk.caption('ai','',false)` then `setState('listening')`.
- On `interrupted` (server) or user tapping the orb/"Tap to interrupt" → stop playback, `setState('listening')`.
- `AITalk.onEnd` → close the Live session, stop the mic, `go('home')`.
- `AITalk.onMicToggle(muted)` → stop/resume sending mic audio.

---

## Design spec (so it feels like the video)
- **Mood:** full‑screen, near‑black `#07090c`, no chrome. Everything floats. Generous space; the orb and the words are the focus.
- **Ambient glow** (`.at-glow`): a large blurred radial wash at the top that **changes hue with state** — cool blue when *listening*, green/sage when *the tutor is speaking* (matches the green in the video), soft violet when *thinking*. Breathes slowly.
- **Orb:** a soft, multi‑colour gradient blob (blue→violet→sage with a near‑white hot center) that **scales/pulses with the live audio level** and has gentle idle wobble. Tapping it while the tutor speaks = interrupt.
- **Assistant text:** large (26px), top‑left aligned, appears as it's spoken. (Optional nicety: render already‑spoken words bright and not‑yet‑spoken words in `.dim` grey.)
- **User caption:** italic, in a translucent rounded bubble near the bottom.
- **Controls:** two big circular glass buttons — **mic** (turns red when muted) and **end ✕** (red). A small captions toggle top‑right, close ✕ top‑left. Use the app's existing SVG icons, not emoji.
- **Motion:** everything eased and calm (200–600ms). No harsh flashes. Respect `prefers-reduced-motion` by reducing orb amplitude.
- Keep the app's **Inter** font and rounded language so it still feels like JiaYou, just immersive.

## Acceptance criteria
- "AI Talk" appears in the sidebar **and** as a dashboard card; both open the full‑screen screen.
- Tapping it asks mic permission, connects to the **Gemini Live API via an ephemeral token** (no API key in the browser — verify in DevTools/network that the key is never sent from the client), and you can **hold a real spoken back‑and‑forth in Mandarin** with low latency.
- The orb reacts to voice; the tutor's words show at the top; the user's words show in the bubble; **interrupt** works (tap orb or "Tap to interrupt").
- **End ✕** closes the session, releases the mic, and returns to the dashboard.
- If you couldn't finish true Live audio, the **same UI** runs on the SpeechRecognition→/api/chat→TTS fallback. (Note this in your message back to me.)
- `npm run build` passes; deployed on Vercel with `GEMINI_API_KEY` set server‑side only.
