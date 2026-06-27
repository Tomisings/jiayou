# JiaYou — Improvement Plan (execution tracker)

Working through the full audit. Check items off as shipped. Each `[x]` = committed.

## Phase A — AI Tutor (the moat, highest ROI)
- [x] A1. Post-session **report card** (words used · corrections · "practice next" · XP)
- [x] A2. **Mistakes → review deck** (pipe corrections into SRS so real errors become cards)
- [ ] A3. **Scaffolding** — 2–3 tappable suggested replies when stuck
- [ ] A4. **Speed control** — let users pick slower / normal / native tutor speed
- [ ] A5. **Graded role-play missions** — order coffee / ask directions, pass-fail at end
- [ ] A6. **Repeat-after-me** drills — show phrase, say it, score
- [ ] A7. **Pick a voice/persona** for the tutor

## Phase B — Profile / Settings restructure + production basics
- [ ] B1. Section/tab the Profile (Account · Stats · Personalize · Settings)
- [ ] B2. Fix the **Level** selector (derive from progress / read-only, no unlock bypass)
- [ ] B3. Update **Sounds** copy (click SFX removed); verify **Vibration** actually fires
- [ ] B4. **Dark mode** toggle in Settings too
- [ ] B5. **Achievement progress** hints (e.g. "18/25 words")
- [ ] B6. Add **Help/FAQ, Contact, Privacy, Terms, App version**
- [ ] B7. **Delete account** + **Export my data**

## Phase C — Per-feature depth
- [ ] C1. Dashboard **smart next-action** CTA (Review N due / Continue Lesson X)
- [ ] C2. Lessons: **grammar notes** + **end-of-lesson check** before unlocking next
- [ ] C3. Essentials: interactive **Time / Money / Measure** trainers + quiz per toolkit
- [ ] C4. Culture: short **quiz per topic**, award seal only on pass
- [ ] C5. Practice: surface **weak words**; add **typing/recall** mode (not just flip)
- [ ] C6. Dictionary: **example sentences** + **save to my deck**
- [ ] C7. Promote **Writing** (more discoverable)

## Phase D — Production hardening
- [ ] D1. **Empty / loading / error states** across lists
- [ ] D2. **Accessibility** pass (ARIA labels, focus, contrast, keyboard)
- [ ] D3. **PWA** — manifest + service worker (installable, basic offline shell)
- [ ] D4. Performance check (CDN/script audit)
- [ ] D5. (Later/backend) Reminders/notifications · i18n · automated tests · free handwriting

## Notes / decisions
- App is FREE/open during beta; pricing documented in CLAUDE.md §8, built later.
- Corrections report uses the text model (/api/chat) on the saved transcript, not Live.
- SRS store: `S.srs` keyed by 汉字; `srsTouch(word, good)`; due via `dueWords()`.
