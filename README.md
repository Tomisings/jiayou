# JiaYou — Chinese Practice (HSK 1–2)

Premium dashboard-style web app for learning Mandarin the textbook way:
**Level 1 and Level 2, 15 chapters each** — every chapter with its word list and
its own recorded dialogue (capped to vocabulary taught so far), plus listening
drills, roleplay (speak or type), spaced word review, stroke-by-stroke writing,
and 8 bonus everyday scenarios. All dialogue audio = **Gemini studio voices**
(Kore = female tutor, Puck = male learner — consistent across all 224 clips).
Plain HTML/CSS/JS — no build step. Open the folder in VS Code and go.

**Content integrity:** all 297 official words are mapped to chapters, every
word's pinyin/meaning is resolved from the verified open HSK dataset, and every
dialogue line passed an automated character-scope check (no characters beyond
the chapter's cumulative vocabulary). All 176 lesson clips passed an automated
duration-per-syllable audit.

## Run it
1. Open this folder in **VS Code**.
2. Install the **Live Server** extension → right-click `index.html` → "Open with Live Server".
   (or: `npx serve .` / `python3 -m http.server 8000`)
3. Use **Chrome or Edge** for voice input (Web Speech API).

> Don't double-click index.html (file:// blocks mic & audio autoplay). Always use a local server.

## Structure
```
index.html       markup (sidebar shell + views)
css/styles.css   the whole design system (light + dark, CSS variables at top)
js/data.js       CONTENT — scenarios, HSK dataset (290 chars / 239 words), audio index
js/app.js        logic — drills, roleplay, SRS, writing quiz, Supabase, BYO-Gemini free talk
audio/           288 MP3s — 30 chapter dialogues + 8 scenarios (Gemini Kore+Puck), words (neural)
supabase.sql     run once in Supabase SQL editor for Google login + cloud sync
```

## Design system
Inter font · type scale 32/20/18/16/14 · light-gray canvas `#F4F4F5` · white cards with
hairline borders · black pill buttons · one dark hero card with sage bars · thin-line icons ·
dark mode toggle. All tokens are CSS variables at the top of `styles.css` — restyle in one place.

## Deploy free (share with classmates)
- **Netlify Drop**: drag this folder at https://app.netlify.com/drop → instant URL
- **Vercel / GitHub Pages / Cloudflare Pages**: all work, framework "None"

## Optional setup
- **Cloud sync + Google login**: create a free Supabase project → run `supabase.sql` →
  Auth → URL Configuration → add your deployed URL → paste Project URL + anon key in-app
  (Profile → Cloud sync) or hardcode in `js/app.js` (`BAKED_SB`). Anon key is safe to ship
  (row-level security in the SQL).
- **Free Talk (AI conversation)**: paste a free Gemini key (aistudio.google.com) in
  Profile → AI tutor. Key stays in the browser; calls Google directly.

## Add content
Add a scenario in `js/data.js` (copy an object in `window.SCEN`). Generate audio clips free:
```bash
pip install edge-tts
edge-tts --voice zh-CN-XiaoxiaoNeural --text "你好" --write-media audio/<id>_d0.mp3
```
Name clips `<scenarioId>_d<lineIndex>.mp3` / `<scenarioId>_w<wordIndex>.mp3` and add the
names to `window.AUDIO_KEYS`. Missing clips fall back to the browser's Chinese voice automatically.

---
Created with love by **Tomisin Odukoya** · linkedin.com/in/tomisin-odukoya
Audio: Gemini studio voices + Microsoft neural words · Strokes: HanziWriter · Data: open HSK sets
