# JiaYou — Post-Research Blueprint (the "after" picture)

**Companion to UX_RESEARCH_AUDIT.md. Nothing here is built yet.** This shows what the app
will look like and how it will flow once the research is implemented — review it, edit it,
and only then do we build (one small change at a time).

---

## 1. Projected rating after implementation

| Dimension | Now | After | What moves it |
|---|---|---|---|
| Content quality | 9 | 9 | (already strong; +Lesson 0 pinyin course) |
| AI Tutor | 8 | **9.5** | talk-time-only meter, calm timer, unchanged core |
| Beginner first hour | 4 | **9** | Lesson 0, value-before-login, beginner dashboard |
| Navigation / IA | 6 | **8.5** | hierarchy fix, cross-links between sections |
| Dashboard | 5 | **9** | one hero action, everything else demoted |
| Writing game | 5 | **8.5** | structural splits, 米字格 frame |
| Level/progress sync | 5 | **9** | lesson-gated words everywhere |
| Retention loop | 7 | **8** | streak moments, checklist (9+ needs push notifications — post-launch) |
| Polish | 7 | **8.5** | motion, pinyin scale, celebration moments |
| Security | 8 | **8.5** | talk-time server cap, rate limit |

**Overall: 6.8 → ~8.7 / 10.**
The remaining gap to 9.5+ is things that need a backend/app-store presence: push
notifications, graded stories library, offline packs, native app wrapper. Those come after
launch. 8.7 puts the beginner experience at parity with HelloChinese while keeping a moat
(live AI tutor) neither competitor has.

---

## 2. The complete build list (in build order — each row is one PR)

**Phase 1 — Bugs & quick wins (a day)**
1. Fix `<\h2>` typo (index.html:90)
2. Level selector: block Lv-2 content without Lv-1 completion (not just the label)
3. Tutor timer → counts only while mic is open OR tutor is speaking; server sanity-cap
4. Timer badge: dim/subtle, turns red only under 2 min

**Phase 2 — Learning-path integrity (2–3 days)**
5. Word review/practice: new words come only from completed + current lesson
6. Listening drills + writing game default pool: same lesson gating
7. In-lesson progress bar (segments: dialogue 1-4 · drill · check)
8. Lesson-complete celebration screen (full-screen, XP count-up, "Lesson 5 unlocked →")

**Phase 3 — The beginner path (3–4 days)**
9. **Lesson 0: "Pinyin & Tones"** — 3 mini-units (pinyin sounds · four tones with audio
   minimal pairs · reading tone marks), auto-assigned to placement=beginner
10. **Value before login** — Lesson 0/1 playable anonymously; sign-in prompt appears at the
    first "save your progress" moment (end of first lesson)
11. **Beginner dashboard state** — until Lesson 2 is done, home shows ONE card
    ("Continue: Pinyin & Tones · 3 min") + first-week checklist; the full dashboard
    unlocks progressively

**Phase 4 — Dashboard hierarchy (1–2 days, CSS/order only — no rebuild)**
12. Hero = one big Continue button (smart-next); AI Tutor CTA second; chart + leaderboard +
    bonus scenarios move below the fold; greeting carries streak emotion

**Phase 5 — Writing game upgrade (3–4 days)**
13. Character decomposition data for ~300 HSK 1–2 chars (structure type + split point),
    generated from Make-Me-A-Hanzi / cnchar
14. Single 米字格 frame: given component ghosted grey in place, learner writes the missing
    component in the same square
15. Rotation: if they wrote the right side last time, next time they get the left; then
    full-character-from-memory as the final stage per character

**Phase 6 — Polish & connection (2 days)**
16. View transitions (150ms fade/slide, respects reduced-motion)
17. Streak milestone celebrations (day 3/7/14/30) + streak-at-risk greeting
18. Pinyin type-scale audit (one consistent size/contrast everywhere)
19. Dictionary: recent searches + tap a character → stroke animation → "practice writing this"
20. Signature lesson-complete sound

**Phase 7 — Mascot & tactile layer (3–4 days)** *(preview approved: scratchpad/panda-preview.html)*
21. **团团 Tuántuan the panda** — pure-SVG mascot (no image files), red scarf, 5 poses:
    idle (blink/bob) · happy (correct answers) · celebrate (lesson complete, streak
    milestones) · encouraging (wrong answers, empty states) · sleepy (streak at risk,
    "Tuántuan is waiting…"). Roles are strict: **panda = learning companion, orb = the AI
    tutor's voice** — never both doing the same job on one screen.
22. **Panda side pop-up** for the AI Tutor nudge (replaces the dashboard tutor card):
    slides in from the edge with a contextual line ("Try the AI Tutor to improve your
    spoken Chinese"). Max once per session, auto-dismisses ~6s, tap to open Tutor,
    never shown to guests (tutor requires sign-in).
23. **Duolingo-style physical buttons** app-wide — hard bottom edge, compresses on press
    (~20 lines CSS); XP counters count up; progress bars fill with spring overshoot.
24. Dashboard greeting becomes panda + speech bubble (streak emotion lives in the bubble).
25. Panda face = app-store icon.

**Post-launch (not now):** push notifications, weekly recap email, graded micro-stories,
tone-pair pitch drills, rate-limit /api/chat.

---

## 3. The new app flow

### First-time visitor (no account) — the critical path
```
Open site
   │
   ▼
Onboarding (no login needed): "Why are you learning?" → placement (beginner / know some)
   │
   ├── BEGINNER ──► Lesson 0.1 starts IMMEDIATELY (pinyin sounds, ~3 min, interactive)
   │                    │
   │                    ▼
   │                "🎉 First lesson done! +25 XP" ──► "Sign in with Google to save
   │                                                    your progress" ◄── THE hook moment
   ▼
KNOWS SOME ──► placement quiz ──► lands on the right lesson, same sign-in moment after it
```
No wall before value. The user has *learned something* before we ask for anything.

### Returning user (daily loop)
```
Open app ──► Dashboard: "Day 6 🔥 · one big CONTINUE button"
   │
   ▼
Tap Continue ──► exactly the right next thing (lesson chunk / due review / tutor)
   │                       ▲ smart-next already exists — it becomes the hero
   ▼
Finish (3–8 min) ──► celebration + goal donut fills ──► "Talk about it with your tutor?"
                                                          (activities hand off to each other)
```

---

## 4. Page by page — how it will look

### 4.1 Dashboard (returning user)
```
┌────────────────────────────────────────────────┐
│ 早上好, Tomisin!  Day 6 🔥 — keep it alive      │   ← greeting now carries the streak
│                                                │
│ ┌────────────────────────────────────────────┐ │
│ │  ▶  CONTINUE — Lesson 5 · Dialogue 3       │ │   ← THE hero. The ONLY action card.
│ │     ~4 min · 60% through this lesson       │ │
│ └────────────────────────────────────────────┘ │
│                                                │
│   (no AI Tutor card — the tutor is promoted    │
│    by the elevated center nav button + the     │
│    panda side pop-up, once per session)        │
│                                                │
│  🔥 6 days   ·   142 words   ·   goal ◔ 2/3    │   ← KPIs shrink to one slim strip
│  ("Level" card replaced by words-learned count) │
│ ─────────────── scroll ────────────────────────│
│  Weekly activity chart                         │   ← everything below the fold
│  This week's leaderboard                       │
│  Continue learning (lesson cards)              │
│  Bonus scenarios · Culture "did you know…"     │
└────────────────────────────────────────────────┘
```

### 4.2 Dashboard (brand-new beginner — first 2 lessons)
```
┌────────────────────────────────────────────────┐
│ 你好! Let's get you speaking Chinese.           │
│                                                │
│ ┌────────────────────────────────────────────┐ │
│ │  ▶  START HERE — Pinyin & Tones            │ │   ← the ONLY card. Zero overwhelm.
│ │     Unit 1 of 3 · 3 minutes                │ │
│ └────────────────────────────────────────────┘ │
│                                                │
│  Your first week                               │   ← checklist (research: beats tours)
│  ✅ Learn how Chinese sounds                    │
│  ⬜ Finish Lesson 1 — greetings                 │
│  ⬜ Meet your AI tutor (say 你好!)               │
│  ⬜ Review your first 10 words                  │
│  ⬜ Write your first character                  │
└────────────────────────────────────────────────┘
Full dashboard modules appear one by one as they become relevant
(leaderboard after first XP, chart after day 2, etc.)
```

### 4.3 Lesson 0 — Pinyin & Tones (new content, 3 units)
- **Unit 1 · The sounds:** tap-to-hear pinyin table highlights (b/p/m/f…, zh/ch/sh/r
  with mouth-position hints); "which sound did you hear?" taps.
- **Unit 2 · The four tones:** mā má mǎ mà with audio; visual pitch arrows; minimal-pair
  quiz ("did you hear mā or mà?"). Uses existing audio pipeline + TTS.
- **Unit 3 · Reading tone marks:** map marks → tones; 5 words they'll meet in Lesson 1
  (你好, 谢谢…) so Lesson 1 feels familiar, not new.
- Same lesson UI as today (no new screens to design) — just new data + one drill type.

### 4.4 Inside a lesson
```
┌────────────────────────────────────────────────┐
│ Lesson 5 · At the restaurant     ▰▰▰▰▱▱▱  4/7  │  ← NEW persistent progress bar
│                                                │
│  (unchanged: scene image, dialogue line,       │
│   audio, pinyin/en toggles, drills)            │
└────────────────────────────────────────────────┘
End of lesson  ──►  FULL-SCREEN: confetti · "课文完成!" · +40 XP counts up ·
                    words-you-learned chips · [Practice with your tutor] [Next lesson →]
```

### 4.5 AI Tutor
Chooser unchanged. In-session:
```
● Live · 8:43 talk time left        ← dim grey chip; counts ONLY while you talk or
                                      the tutor speaks; red only under 2:00
(orb) (captions) (tap-to-talk) (hint) — all unchanged
```
The quota message changes from "your 10 minutes" to "10 minutes of *conversation*" —
the same allowance now feels 2–3× bigger. Report card, mistakes→review: unchanged.

### 4.6 Practice / Word review
Same screens — different *word source*:
- New words come only from lessons you've completed + your current lesson.
- Sub-line becomes honest: "Lesson 1–5 words · 12 due · 38 learning".
- After finishing Lesson N, the review pool visibly grows ("+8 new words from Lesson 5") —
  sections now *feed* each other instead of living apart.

### 4.7 Writing — the 米字格 upgrade (biggest visual change)
```
   BEFORE (two boxes)              AFTER (one workbook square)
 ┌────────┐  ┌────────┐          ┌──────────────┐
 │  女     │  │ write  │          │ ╲   ┆   ╱    │   ← 米字格 guide lines
 │ (given)│  │  here  │   ──►    │   好          │
 └────────┘  └────────┘          │ 女 ghosted    │   ← given component in pale grey,
                                 │ 子 you write  │     IN PLACE inside the square
                                 └──────────────┘
                                 "好 hǎo · good — write the RIGHT side (子)"
```
- Split follows real structure: 好=⿰女子 (left/right), 茶=⿱艹⿻ (top/bottom), 国=⿴囗玉
  (enclosure). Rotation: wrote the right side today → get the left side next time →
  finally the whole character from memory.
- Per-character mini-ladder shown as dots: ◉◉○ (part 1 done · part 2 done · full char).
- Same page layout, controls, and lesson picker otherwise.

### 4.8 Dictionary
Same search-first design, plus:
- Empty state = your recent searches + "words you saved this week".
- Tap any character in a result → it animates its strokes inline → button
  "Practice writing 好 →" (jumps into Writing). Dictionary stops being a dead end.

### 4.9 Essentials / Culture / Profile
- **Essentials:** unchanged UI; number/time trainers get pulled into daily quests
  ("Do 5 number drills") so they're discovered.
- **Culture:** unchanged (already the best section); one rotating "Did you know…" teaser
  card at the bottom of the dashboard.
- **Profile:** unchanged tabs; Level becomes read-only ("Level 1 · complete Lesson 15 +
  the check to reach Level 2"), earned not picked.

### 4.10 Navigation
- Mobile: same 5 tabs (Home · Lessons · Tutor · Practice · More), BUT the center **Tutor
  tab becomes an elevated circular button** — slightly larger, raised above the bar line,
  with the animated orb as its icon (the Instagram-camera pattern for a flagship feature).
  Subtle pulse once per day if the user hasn't spoken to the tutor yet; calm otherwise.
```
     ┌──────────────────────────────────┐
     │                 ╭────╮            │
     │  🏠      📖    │(orb)│    🃏   ⊞  │   ← Tutor raised out of the bar,
     │ Home  Lessons  ╰────╯ Practice More│     no text needed — it reads as
     └──────────────────────────────────┘     "this is the special one"
```
- Desktop sidebar: same 9 items but grouped with two small section labels —
  **LEARN** (Dashboard, Lessons, AI Tutor, Practice) / **EXPLORE** (Essentials, Dictionary,
  Writing, Culture) — Profile pinned at bottom. Grouping, not removal.
- Motion: 150ms fade/slide between views, site-wide.

---

## 5. What does NOT change (protected)

- The visual identity: colors, cards, typography, the orb, culture red/gold.
- Lessons content, per-line audio, scene images, drills.
- Tutor conversation engine, report card, suggestions, mistakes deck.
- Mobile 5-tab nav, Profile tabs, Essentials trainers, Culture passport.
- The SPA architecture (no framework rewrite, ever).

---

## 6. Decisions — ALL CONFIRMED by the owner (2026-06-29)

1. **Beginner dashboard:** hide everything except the one card; modules reveal progressively. ✅
2. **Sign-in moment:** prompt at the end of the first unit (~3 min in), earliest save point. ✅
3. **Talk-time meter:** counts BOTH the user's mic time and the tutor's speaking time
   (output audio is the expensive part); silence/thinking time is free. ✅
4. **Desktop nav:** keep all 9 items, grouped under LEARN / EXPLORE labels, Profile at bottom. ✅
5. **Lesson 0 scope:** 4 units — sounds · four tones · tone marks · **numbers 1–10** (easy
   early win: 一 二 三 are readable instantly). ✅
6. **Streak milestones (day 3/7/14/30):** FULL-SCREEN celebration takeover (confetti, big
   flame), Duolingo-style — the emotion is the point. ✅
7. **Leaderboard:** stays on the dashboard, below the fold. ✅
8. **Guest mode:** guests play lessons/reviews/writing free forever, progress in
   localStorage, re-prompted to sign in at natural moments (streak day 2, lesson 3).
   **Exception: the AI Tutor requires sign-in** — guests see an inviting "Sign in to meet
   your tutor" state instead. Protects the Gemini budget AND is the strongest account hook. ✅
9. **No AI Tutor card on the dashboard** (avoid crowding). The tutor is promoted by:
   (a) the elevated center nav button with the orb icon, and (b) the Tuántuan side pop-up,
   max once per session. Dashboard has exactly ONE action card: Continue. ✅
10. **Mascot approved:** 团团 Tuántuan, SVG-only, red scarf, 5 poses; panda = companion,
    orb = tutor voice; panda face becomes the app icon. ✅
