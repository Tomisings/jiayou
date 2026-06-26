# CLAUDE.md — JiaYou (加油) production migration & deploy playbook

**Read this whole file before doing anything.** You are Claude Code working in the user's local VS Code, with this repo connected to GitHub. Your job: turn the current **static vanilla-JS app** in this folder into a **production Next.js app** deployed on **Vercel**, with **Supabase** (database + auth) and **Gemini** (AI tutor) keys held **server-side by the owner** — users never paste any keys.

Work in small, verifiable steps. After each step, run the app locally (`npm run dev`) and confirm it still works before moving on. Do **not** invent secrets; ask the user to paste their own keys into `.env.local` / Vercel.

---

## 0. What this app is (current state)

A polished single-page Mandarin learning app (HSK Level 1 + 2): lessons, 4 dialogues each with audio + scene images, listening drills, roleplay, spaced-review words, a public dictionary, and a "Complete the character" stroke game. It is **plain HTML + CSS + vanilla JS** — no build step, no framework.

Current files in this repo:

```
index.html            # the app shell (sidebar, all views, <script> tags)
css/styles.css         # all styles
js/data.js             # window.SCEN, window.LESSONS, window.HSK, window.AUDIO_KEYS (content)
js/app.js              # ALL app logic (vanilla DOM, ~1200 lines)
audio/                 # 830 .mp3 clips (per-sentence dialogue + word audio)
img/                   # 120 .jpg scene illustrations
supabase.sql           # database schema + row-level security (run once)
README.md
```

External libraries are loaded from CDN inside `index.html` (HanziWriter, cnchar, pinyin-pro, canvas-confetti, @supabase/supabase-js). **Keep the CDN approach** — do not rewrite the UI into React. The whole point is to preserve this working, verified app and only add a thin secure backend around it.

Two things currently ask the user for keys (we are removing that):
1. **Gemini "Free Talk"** — `js/app.js` → `ftAI()` calls Google directly with a key the user pasted (`localStorage 'jy_gem'`).
2. **Supabase sync** — `js/app.js` → `Cloud.cfg()` reads a URL + anon key the user pasted, falling back to a `BAKED_SB = { url, anon }` constant.

---

## 1. Target architecture (decided — build exactly this)

**Next.js (App Router, TypeScript) used as a thin secure wrapper. The existing SPA stays intact and is served as static files; Next.js only provides the secret-backed `/api` route and env management.**

```
┌─ Browser ───────────────────────────────────────────────┐
│  Static SPA (index.html + css/js/audio/img, unchanged)   │
│   • Supabase JS  ── anon key (PUBLIC, RLS-protected) ──►  │
│   • AI tutor  ── POST /api/chat (NO key in browser) ──►   │
└──────────────────────────┬───────────────────────────────┘
                           │
┌─ Vercel ──────────────────▼──────────────────────────────┐
│  Next.js app/api/chat/route.ts                            │
│   • reads process.env.GEMINI_API_KEY  (SECRET, server)    │
│   • (optional) verifies the user's Supabase session       │
│   • proxies to Google Generative Language API             │
└──────────────────────────┬───────────────────────────────┘
                           │
┌─ Supabase ────────────────▼──────────────────────────────┐
│  Postgres + Auth (Google OAuth + email magic link)        │
│  Tables: profiles, progress   •  Row-Level Security ON    │
└───────────────────────────────────────────────────────────┘
```

**Why this shape:** the SPA is finished and works; a React rewrite would risk regressions for zero benefit. Next.js gives us first-class Vercel deploy, env vars, and serverless API routes — exactly what we need to hide the Gemini key. It is also the natural base if we later add Stripe billing, marketing pages, or SSR.

**Key security facts (do not get these wrong):**
- The Supabase **anon key is meant to be public** and is safe to ship in the client — it is useless without a valid login, and Row-Level Security means a logged-in user can only read/write **their own** rows. Ship it client-side via `NEXT_PUBLIC_*` / `js/config.js`.
- The **Gemini API key is a secret** — it must **never** reach the browser. It lives only in `process.env.GEMINI_API_KEY` and is used only inside `/api/chat`.
- The Supabase **service-role key is a secret** — server-only. We do **not** need it for the core app (RLS + anon is enough). Only add it later for admin/billing tasks.

---

## 2. Prerequisites (have the user create these first)

- **Node.js 18+** and npm.
- **GitHub** repo (this folder will be pushed there).
- **Vercel** account (free Hobby tier is fine), connected to the GitHub repo.
- **Supabase** project (free tier). From it you'll need: Project URL, `anon` public key, and (later, optional) the `service_role` key.
- **Gemini API key** from Google AI Studio (`aistudio.google.com` → Get API key). Free tier is enough for a small group.
- (Optional) **Google Cloud OAuth client** if you want "Continue with Google" — email magic-link login needs no extra setup.

---

## 3. Migration steps (do these in order)

### Step 1 — Preserve the current app, then scaffold Next.js around it

```bash
# from the repo root (this folder)
mkdir _spa_backup && cp -r index.html css js audio img supabase.sql README.md _spa_backup/

# scaffold Next.js in place (TypeScript, App Router, no Tailwind, src dir off)
npx create-next-app@latest . --ts --app --eslint --no-tailwind --no-src-dir --import-alias "@/*"
# if it refuses because the dir isn't empty, scaffold in ../jiayou-next and copy the SPA in afterwards
```

Then **delete the demo page** so the SPA can own `/`:
```bash
rm -f app/page.tsx app/page.module.css app/globals.css
```
Keep `app/layout.tsx` (a root layout is required). Make it minimal — it only needs to render `{children}` for API routes; it will not wrap the SPA.

### Step 2 — Move the SPA into `public/`

Vercel/Next serve everything in `public/` at the site root. Put the whole SPA there:

```bash
mkdir -p public/css public/js public/audio public/img
cp _spa_backup/index.html public/index.html
cp _spa_backup/css/styles.css public/css/styles.css
cp _spa_backup/js/data.js   public/js/data.js
cp _spa_backup/js/app.js    public/js/app.js
cp -r _spa_backup/audio/*   public/audio/
cp -r _spa_backup/img/*     public/img/
cp _spa_backup/supabase.sql ./supabase.sql   # keep at repo root for reference
```

Relative paths inside `index.html` (`css/styles.css`, `js/app.js`, `audio/…`, `img/…`) resolve correctly when the page is served at `/`.

### Step 3 — `next.config.mjs`: serve the SPA at `/`, add headers + caching

Create/replace `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      // Serve the static SPA at the site root. /api/* and other routes are unaffected.
      { source: '/', destination: '/index.html' },
    ];
  },
  async headers() {
    return [
      { // long-cache the heavy, content-stable assets
        source: '/:dir(audio|img)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      { // sensible security headers for the whole site
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};
export default nextConfig;
```

> Do **not** create an `app/page.tsx` — if it exists it will hijack `/` and the rewrite won't fire.

### Step 4 — The Gemini proxy: `app/api/chat/route.ts`

This is the ONLY place the Gemini key is ever used. Create `app/api/chat/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';          // edge also works; nodejs is simplest
export const dynamic = 'force-dynamic';

const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-latest'];

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: 'AI not configured' }, { status: 500 });

  // OPTIONAL but recommended once public: require a valid Supabase login so randoms
  // can't burn your Gemini quota. See Step 9. For a private group you may skip it.
  // const user = await requireUser(req); if (!user) return NextResponse.json({error:'auth'},{status:401});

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
```

### Step 5 — Point the SPA at the proxy (edit `public/js/app.js`)

The AI tutor must call our server, not Google. Make these **three** edits in `public/js/app.js`:

**(a) `ftAI()` — replace the direct-Google fetch loop with one call to `/api/chat`.** Find the function that starts `async function ftAI(userText){` and replace its model-loop with:

```js
// --- BEFORE: a for-loop over models fetching generativelanguage.googleapis.com with the user key ---
// --- AFTER: ---
let out = null;
try {
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system: sys, contents: FT.hist.slice(-12) }),
  });
  if (r.ok) { const j = await r.json(); out = j.text || ''; }
} catch (e) { out = null; }
```
Leave everything else in `ftAI` (the `sys` prompt, the ZH/PY/EN parsing, `rpMsg`, `TTS.speak`) unchanged.

**(b) `startFree(id)` — stop requiring a client key.** Find:
```js
function startFree(id){ const s=findUnit(id); const key=store.getItem('jy_gem');
  if(!key){toast('Add a Gemini key in Profile first');return;}
```
Replace those two lines with:
```js
function startFree(id){ const s=findUnit(id);
```

**(c) Always show the "Free talk (AI)" button.** Find (in the roleplay setup):
```js
const ai=store.getItem('jy_gem')?` · <button ... onclick="startFree('${s.id}')">✨ Free talk (AI)</button>`:'';
```
Replace the condition with always-on:
```js
const ai=` · <button class="hint" style="border-style:solid" onclick="startFree('${s.id}')">✨ Free talk (AI)</button>`;
```

### Step 6 — Bake the Supabase **public** config (no user input)

Create `public/js/config.js` (this holds only the **public** Supabase URL + anon key — safe to commit, but better to generate it from env at build; see note):

```js
// Public Supabase config. The anon key is PUBLIC by design (RLS protects data).
// The owner sets these once. Do NOT put the Gemini key or the service_role key here.
window.BAKED_SB = {
  url:  "https://YOUR-PROJECT.supabase.co",
  anon: "eyJ...your anon public key..."
};
```

Load it **before** `app.js`. In `public/index.html`, just before `<script src="js/app.js"></script>` add:
```html
<script src="js/config.js"></script>
```

Then in `public/js/app.js` make `BAKED_SB` read the global. Find:
```js
const BAKED_SB = { url: "", anon: "" };
```
Replace with:
```js
const BAKED_SB = (window.BAKED_SB && window.BAKED_SB.url) ? window.BAKED_SB : { url: "", anon: "" };
```

> **Cleaner option (recommended for selling):** instead of committing `config.js`, generate it at build time from env so nothing is hard-coded. Add to `package.json` scripts:
> `"prebuild": "node -e \"require('fs').writeFileSync('public/js/config.js','window.BAKED_SB='+JSON.stringify({url:process.env.NEXT_PUBLIC_SUPABASE_URL,anon:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}))\""`
> and add `public/js/config.js` to `.gitignore`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` and Vercel.

### Step 7 — Remove the now-pointless "paste your keys" UI from Settings

In `public/index.html`, **delete** these two blocks in the Profile view (users no longer add keys):
- The **"AI tutor — Free Talk (optional)"** card containing `#setGem` + the `saveGem()` button.
- The **"Cloud sync — Supabase (optional)"** card containing `#sbUrl`, `#sbKey`, `saveSb()`.

Keep the **sign-in** UI (Continue with Google / Email magic link) — it uses the baked Supabase config. In `public/js/app.js` you can leave `saveGem`/`saveSb` defined (harmless) or delete them along with their `paintProfile()` references to `#gemState`/`#sbState`. Test after removing.

### Step 8 — Dependencies

`create-next-app` already installs `next`, `react`, `react-dom`, `typescript`, and types. Add the Supabase server client (used only if you enable the auth-gate in Step 9):

```bash
npm install @supabase/supabase-js
```

No Gemini SDK is needed — the route uses `fetch`. The browser libraries stay on CDN (already in `index.html`); no npm install needed for them. (If you prefer to self-host them for reliability, `npm i hanzi-writer cnchar pinyin-pro canvas-confetti` and copy their `dist` files into `public/js/vendor/`, then update the `<script>` srcs — optional, do later.)

### Step 9 — (Recommended before going public) gate `/api/chat` behind login

So strangers can't spend your Gemini quota. Add a helper `lib/auth.ts`:

```ts
import { createClient } from '@supabase/supabase-js';
import { NextRequest } from 'next/server';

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
```
Uncomment the `requireUser` lines in `app/api/chat/route.ts`, and in `public/js/app.js` send the token: when calling `/api/chat`, include `headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer ' + (Cloud.sb ? (await Cloud.sb.auth.getSession()).data.session?.access_token : '') }`. Also add a light **rate limit** later (e.g. Upstash Redis or a `progress`-table counter) — note it as a TODO.

### Step 10 — Supabase setup (in the Supabase dashboard)

1. **SQL Editor** → paste and run the contents of `supabase.sql` (creates `profiles`, `progress`, RLS policies, and the new-user trigger).
2. **Authentication → URL Configuration** → add your Vercel URLs to **Redirect URLs**: `http://localhost:3000` (dev) and `https://YOUR-APP.vercel.app` (prod), plus your custom domain when you have one.
3. **Authentication → Providers → Google** → enable it and paste a Google OAuth client ID/secret (optional; email magic-link works with no setup).
4. **Project Settings → API** → copy **Project URL** and **anon public** key → these go into `config.js` / `NEXT_PUBLIC_*` env (Step 6). The **service_role** key (also here) is a secret — only add it to server env if/when you build admin features.

### Step 11 — Git hygiene & local env

Create `.env.local` (this file is git-ignored — never commit it):
```
GEMINI_API_KEY=your-real-gemini-key
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...anon...
# SUPABASE_SERVICE_ROLE_KEY=...   # only if/when you add admin/billing features
```
Create `.env.example` (safe to commit — placeholders only):
```
GEMINI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
Confirm `.gitignore` includes: `.env*` (except `.env.example`), `node_modules`, `.next`, and (if using the build-time config option) `public/js/config.js`.

Local check:
```bash
npm run dev      # open http://localhost:3000 — full app loads, audio/images play
                 # Roleplay → "✨ Free talk (AI)" returns a reply (proves /api/chat + key work)
                 # Profile → Continue with Google / magic link signs in; progress syncs
npm run build && npm start   # production build must succeed with no errors
```

### Step 12 — Deploy: GitHub → Vercel

```bash
git add -A
git commit -m "Productionize JiaYou: Next.js wrapper, server-side Gemini proxy, baked Supabase config"
git push origin main
```
In **Vercel**: New Project → import the GitHub repo → framework auto-detects **Next.js** → before deploying, add **Environment Variables** (Project → Settings → Environment Variables) for Production *and* Preview:
- `GEMINI_API_KEY` (secret)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- (`SUPABASE_SERVICE_ROLE_KEY` only if you added admin features)

Deploy. Then add the resulting `https://YOUR-APP.vercel.app` to Supabase **Redirect URLs** (Step 10.2). Add a custom domain in Vercel → Domains when ready.

---

## 4. Environment variables (single source of truth — the owner sets these)

| Variable | Where it lives | Secret? | Used by |
|---|---|---|---|
| `GEMINI_API_KEY` | Vercel env + `.env.local` | **YES — server only** | `app/api/chat/route.ts` |
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel env + `.env.local` | No (public) | client Supabase + auth helper |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel env + `.env.local` | No (public, RLS-protected) | client Supabase + auth helper |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel env (optional, later) | **YES — server only** | future admin/billing only |

This is the "single API source" the owner controls. Users sign in and use the app; they never see or enter a key.

## 5. Security checklist (verify before sharing the URL)

- [ ] `GEMINI_API_KEY` appears **only** in `app/api/chat` and env — `grep -ri "GEMINI" public/` returns nothing.
- [ ] No secret is committed: `git grep -iE "service_role|GEMINI_API_KEY"` is empty; `.env.local` is git-ignored.
- [ ] Supabase RLS is **ON** for `profiles` and `progress` (the SQL does this) — a logged-in user can only touch their own rows.
- [ ] `/api/chat` is gated behind a valid Supabase session (Step 9) before the URL is public, and a rate limit is on the roadmap.
- [ ] Supabase **Redirect URLs** include exactly your real origins (no wildcards in prod).
- [ ] HTTPS only (Vercel default); security headers from `next.config.mjs` are present.

## 6. Future (when you start selling)

- **Billing:** add Stripe Checkout + a `subscriptions` table; gate `/api/chat` and premium lessons on subscription status (use the service-role key server-side via a Supabase webhook).
- **Rate limiting / cost control:** per-user daily AI cap (Upstash Redis or a counter column); cap `maxOutputTokens`.
- **Marketing:** add real Next.js pages (`app/(marketing)/page.tsx`) for a landing page while the app stays at `/app` (adjust the rewrite).
- **Analytics:** Vercel Analytics + Supabase logs.
- **Audio/CDN:** the 830 mp3s are ~8 MB total and cache-immutable; fine on Vercel. If it grows, move `audio/` + `img/` to Supabase Storage or a CDN bucket and update the paths.

## 7. Definition of done

`npm run build` passes; the deployed Vercel URL loads the full app; dialogue/listening audio plays; the AI "Free talk" works **without any user key**; Google/email sign-in works and progress syncs across devices; no secret is in the client bundle or git history.

---

## 8. Pricing & monetization (POST-BETA — not live yet)

**Status: the app is currently FREE and OPEN during beta.** No payment is wired.
The goal of beta is to hook users and gather feedback. The plan below is the
agreed structure to switch on at full launch. Refine before shipping.

### Cost model (the AI Tutor is ~all of the variable cost)

- Model in use: **Gemini 3.1 Flash Live** (native audio).
- Verified Google pricing (ai.google.dev/gemini-api/docs/pricing): audio **input
  $3.00 / 1M tokens** ($0.005/min), audio **output $12.00 / 1M tokens**
  ($0.018/min). Audio is counted at **25 tokens/second**. Output is 4× input.
- Derived cost per **session-minute** (app defaults to push-to-talk + short HSK-1
  turns): input ~0.2 min + output ~0.35 min + ~12% text/context overhead
  ≈ **$0.008/min ≈ ₦13/min** at ₦1,600/$. **Plan conservatively at ₦16/min**
  (a hands-free user who streams mic continuously costs ~₦22/min — another reason
  every paid tier has a hard monthly minute cap).
- Infra (Netlify/Vercel + Supabase + PostHog) is on free tiers at current scale →
  ≈ ₦0 marginal per user. Paystack fee: 1.5% + ₦100, capped ₦2,000.

### Tiers (Naira; quarterly ≈ −11%, yearly ≈ −26%)

| | **Free** | **Plus** | **Pro** |
|---|---|---|---|
| Monthly | ₦0 | **₦4,500** | **₦9,000** |
| Quarterly | – | ₦12,000 | ₦24,000 |
| Yearly | – | ₦40,000 | ₦80,000 |
| **AI Tutor** | **7 min/day** | **300 min/month** pool | **600 min/month** pool |
| Lessons | HSK 1 only | HSK 1 + 2 | HSK 1 + 2 + early access |
| Lesson practice (AI) | 1/day | Unlimited | Unlimited |
| Word review | 10 cards/session | Unlimited | Unlimited |
| Culture | 3 topics (sampler) | All | All |
| Conversation history | Last 3 | All | All |
| Leaderboard | View | Compete | Compete |
| Streak freezes | 2 total | 5/month | Unlimited |
| Pronunciation | Basic | Detailed | + tone drills |

> **IMPORTANT — free drops to 7 min/day at launch.** Today free = **10 min/day**
> (`AI_DAILY_LIMIT_SECONDS=600`). When pricing goes live, lower free to **7 min/day**
> (`420`) so the free tier doesn't match what Plus effectively offers per day
> (300 min/month ≈ 10/day). Beta keeps 10/day to maximise hook + feedback.

### Why these numbers
- Pools sized so a **maxed-out or shared account ≈ break-even**, never a runaway
  loss (the account-sharing risk): Plus worst case 300×₦16 = ₦4,800 ≈ ₦4,500;
  Pro 600×₦16 = ₦9,600 ≈ ₦9,000. At realistic ~50% utilisation, margins are
  **43–45%** (Plus nets ~₦1,900, Pro ~₦4,000/month).
- **No "unlimited" AI** on Pro — capped pool protects the Gemini wallet from
  shared logins (common among Nigerian students).
- Free is **minute-generous to hook** but **content-gated** (HSK 1 only, capped
  reviews, culture sampler, 1 lesson-practice/day). Paid value = full content +
  removed caps + a flexible, bingeable minute pool (use 40 min in one sitting,
  impossible on free's daily cap).

### Provider: **Paystack** (decided)
- Naira-native, real Subscriptions API (plans + auto-charge + webhooks). The
  customer must complete one transaction first (card/direct-debit authorisation)
  before a subscription can recur. LemonSqueezy only if we later sell globally in USD.
- Build when ready: Supabase `subscriptions` table (user_id, plan, paystack refs,
  status, current_period_end) · `/api/checkout` (init transaction) ·
  `/api/paystack-webhook` (verify signature; handle `charge.success`,
  `subscription.create`, `invoice.payment_failed`, `subscription.disable`) ·
  a `plan` flag that sets each user's daily/monthly AI limit in
  `lib/auth.ts` + `/api/live-token` · a pricing page/modal · billing section in Profile.