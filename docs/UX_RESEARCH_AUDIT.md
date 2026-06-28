# JiaYou (加油) — Comprehensive UX/UI & Learning-Design Research Audit

**Prepared:** 2026-06-28 · Research-only (no code changed) · Author: Claude (Opus 4.8)
**Scope:** Full walkthrough of the shipped app + literature review (UX principles,
cognitive science, language-learning pedagogy, competitor teardown) + a scored
comparison against billion-dollar language apps, with a prioritized fix list.

> **The one-line verdict:** You have built a *content-rich, visually polished, feature-complete*
> app that an **intermediate learner who already knows the material** (you, your HSK-2 brain)
> can navigate beautifully — and that a **true beginner gets lost in**. Your sister's struggle
> is not a fluke; it is the predictable result of one core problem: **the app is organized
> like a feature catalogue, not like a guided journey.** Almost everything else is downstream of that.

---

## 0. What the app actually is (verified by reading the code)

A polished single-page Mandarin app, vanilla JS, served as static files inside a thin Next.js
wrapper. Content is genuinely substantial:

| Asset | Count |
|---|---|
| Structured lessons (`LESSONS`) | **30** (15 × Level 1, 15 × Level 2) |
| Bonus scenarios (`SCEN`) | **38** |
| Essentials toolkits | 8 |
| Culture topics | present (festivals/food/everyday/slang/characters) |
| Studio audio clips | **830 .mp3** |
| Scene illustrations | **120 .jpg** |
| AI Tutor (Gemini Live voice) | wired, gated behind login |

Feature surface already built (from `IMPROVEMENTS.md` / code): XP + levels, streak, daily goal
donut, weekly bars, daily quests, leaderboard, achievements/badges, SRS review deck,
mistakes→deck, AI report card, scaffolding hints, tutor persona/voice/speed, dictionary
(124k CC-CEDICT), stroke practice + "complete the character" game, dark mode, PWA, onboarding +
placement test, accessibility pass, automated tests.

**This is a LOT of product.** The problem is not "too little." It is **organization, sequencing,
and first-run guidance.** Keep that lens for everything below.

---

## 1. The single biggest finding — navigation overload (Hick's Law + Miller's Law)

### What the code shows
```
Desktop sidebar (NAV):  Dashboard · Lessons · AI Tutor · Practice · Essentials ·
                        Dictionary · Writing · Culture · Profile      → 9 destinations
Mobile bottom (NAV_MOB): Home · Lessons · Tutor · Practice · More      → 5, with
  More sheet (NAV_MORE): Culture · Essentials · Dictionary · Writing · Profile → +5 hidden
```
On top of that, **sections have their own nested tabs**: Practice has 3 (Scenarios / Word Review /
Speaking), Writing has 2 (Stroke / Complete), Profile has 4 (Stats / Tutor / Settings / Account).
So a beginner faces **9 top-level choices, several of which fan out again.**

### What the science says
- **Hick's Law:** decision time grows logarithmically with the number of options. Reduce the
  options shown at once and the interface becomes "quicker to navigate and easier to learn."
  ([Laws of UX](https://lawsofux.com/hicks-law/), [Dovetail](https://dovetail.com/ux/hicks-law/))
- **Miller's Law:** working memory holds ~**4–7** items, not 9. A 9-item primary nav exceeds the
  budget *before the user has learned a single word.*
  ([cognitive load in UX](https://uxtbe.medium.com/cognitive-load-in-ux-design-692ecfc31785))
- **Progressive disclosure (Slack pattern):** hide everything except the one thing a new user
  needs; reveal the rest *after* the first success. ([Hick's Law / Slack](https://lawsofux.com/hicks-law/))

### Why your sister got stuck
The labels also **overlap semantically**. To a beginner, "Lessons," "Practice," "Essentials,"
and "Writing" all sound like "the place where I learn." Scenarios appear in **two** places
(Dashboard "Bonus scenarios" *and* Practice → Scenarios). There is no single obvious "**I am here,
press this**" surface. She had to *choose where to learn* before she could learn — that is a tax
an expert pays without noticing and a beginner pays with anxiety.

### What the billion-dollar apps do instead
Duolingo is *"a gamification engine that happens to teach languages"*
([925studios](https://www.925studios.co/blog/duolingo-design-breakdown),
[Tear Them Down](https://tearthemdown.medium.com/product-teardown-duolingo-gamification-for-retention-3a2a2dea1fd2)).
Its primary surface is **one thing: the path.** You never decide "where to learn" — there is a
single glowing "next lesson" node. Profile, leagues, shop are peripheral. **One decision, removed.**

> **Recommendation (highest ROI in the whole document):** Collapse the primary nav to **~5**:
> **Learn (the path) · Practice · Tutor · Dictionary · Profile.** Fold Lessons + Essentials +
> Writing + Culture *into* the Learn path as node types along the journey (a "writing node," a
> "culture node" between lessons). This is the change that fixes the beginner experience.

---

## 2. The "path" problem — you have lessons, but no journey

Today `paintLessons()` renders a **grid of lesson cards**. Unlock gating exists
(`isLessonUnlocked`) — good — but a grid still says *"here is a catalogue, pick one,"* whereas a
**vertical path** says *"do this one next."* Duolingo's tiered path uses early easy wins to build
self-efficacy and *removes the next-step decision entirely* — early levels are deliberately
"easy wins to hook the user."

You already have the raw material: `nextLesson()`, `smartNext` CTA, unlock logic. The CTA is
correct but it is **buried below the KPI cards and the donut** on the Dashboard. The first thing a
beginner should see on open is a single, unmissable **"Start here →"**.

> **Recommend:** Make the path the home screen. One scrollable spine of nodes
> (lesson → lesson → writing → culture → checkpoint), current node pulsing, everything after it
> dimmed. Kill the lesson grid as the primary view.

---

## 3. Activation friction — you block beginners *before* the "aha moment"

From the code:
```js
function openScen(id){ const s=findUnit(id); if(!s)return;
  if(!Cloud.user){ openAuth(); return; }   // ← cannot even open a lesson without an account
```
And the AI Tutor shows a "Sign in to talk" wall. Lesson cards for guests render a 🔒
"Sign in to access."

### What the research says
- The goal is to deliver the **"aha moment" (first real value) within 60 seconds**; users who hit
  a core feature in the first 60 s are **3–5× more likely to stick**, and good onboarding yields
  **40–60% Day-1 retention**. ([NextNative](https://nextnative.dev/blog/mobile-onboarding-best-practices),
  [VWO](https://vwo.com/blog/mobile-app-onboarding-guide/))
- **Reduce signup friction; let users experience value first**, then ask for the account.

You are doing the opposite: the gate comes *before* any value. A curious beginner who wants to
"just try one lesson" hits a signup wall and many will bounce.

> **Recommend:** Let guests complete **Lesson 1 (and the tone/survival primer) with zero login.**
> Capture the account *after* the first win ("Nice — you just said your first 3 phrases! Create a
> free account to save your streak."). This is the standard freemium activation curve and it is
> the difference between a 10% and a 45% Day-1.

Note also: **onboarding only fires after sign-in** (`setTimeout(()=>Onboard.open(),400)` inside the
cloud-merge path) and is **skippable at every step**. So the very users who most need the
tones/pinyin primer (brand-new beginners) can reach the HSK content having seen none of it. The
primer should run **on first open, before anything else, login or not.**

---

## 4. The core learning loop is a "choice screen," not a flow

Opening a lesson (`openScen`) drops the user into a modal offering, as equal peers:
**Listening · Roleplay · Dialogue**, plus the **word list**, plus **grammar points**. Five things,
no recommended order, and **Listening is listed first** — which is pedagogically backwards for a
beginner (you should *meet* the dialogue before you're tested on hearing it).

- This repeats the Hick's-Law tax *inside* every lesson.
- There is no "do this, then this, then this" spine. An expert knows to study first; a beginner
  taps "Listening," fails, and feels dumb.

The literature on **safe failure** matters here: Duolingo's whole design is about *"how to make
failure feel safe so users keep practicing instead of quitting."* Right now a beginner's first
in-lesson action can easily be a failed listening drill.

> **Recommend:** Make each lesson a **linear mini-flow**: Study the dialogue (with audio) →
> tap-the-words listening → guided roleplay → 4-card review → ✅ done + XP. One "Continue" button,
> no menu. Reveal "free practice modes" only after the guided pass.

---

## 5. Attention span & lesson length — is it bite-sized?

Research is blunt here: average sustained attention is **~47 seconds** before a refocus, and the
sweet spot for a learning module is **3–10 minutes** (some say 8–12). Microlearning can lift
retention up to ~80% and engagement ~50% vs long sessions.
([Nibble](https://nibble-app.com/blog/benefits-of-microlearning),
[Arist](https://arist.com/resources/blogs/microlearning-research-benefits-and-best-practices),
[Speach](https://speach.me/blog/the-8-second-attention-span-how-visual-micro-learning-is-reshaping-corporate-training))

- Some of your lessons have **multiple dialogues** (`groups`) studied in one sitting — that can run
  long. There is **no time estimate** ("≈3 min") on any lesson card, and **no explicit lesson
  cap.** Duolingo tells you a lesson is short; you don't.
- The donut goal is "**3 activities/day**" — good instinct, but "activity" is vague to a beginner.
  Duolingo's "XP toward a daily goal" is more legible.

> **Recommend:** Put a **"≈3 min · 8 words" estimate on every node.** Cap a single lesson session
> at one dialogue + its drill (~5 min); chain the rest as separate nodes. Show a tiny progress
> spine *inside* the lesson so the end is always visible (Goal-Gradient effect — people push
> harder as the finish line appears).

---

## 6. Mandarin-specific pedagogy — your biggest *content* gap vs HelloChinese

This is where dedicated Chinese apps beat generic ones, and where you're currently thin:

- **Tones & pinyin as an ongoing system, not a one-time primer.** HelloChinese "handles tones
  properly from day one with **visual pitch diagrams and actual feedback** on pronunciation, not
  just a checkmark," and drills tricky tones until you nail them 3× in a row.
  ([Linguasteps](https://linguasteps.com/languages/hello-chinese-review-2025-is-this-the-best-way-to-learn-chinese))
  Your tone primer is a single onboarding step that plays 妈/麻/马/骂; after that, tones largely
  vanish from the explicit curriculum.
- **Pronunciation feedback.** Your roleplay/placement use the **browser `SpeechRecognition`**,
  which `ROADMAP.md` itself flags as unreliable ("it doesn't hear me"). HelloChinese gives real
  per-tone feedback. The Gemini Live tutor is your ace here — it *can* hear and correct — but it is
  paywalled-by-login and not wired into the lesson flow.
- **Comprehensible input / graded reading.** Du Chinese's model — graded readers with tap-to-look-up
  — is the evidence-backed "i+1" path (Krashen). 30–60 min/day of comprehensible input produces
  measurable progress in 3–6 months.
  ([Fluentide](https://fluentide.com/chinese/comprehensible-input)) You have dialogues but no
  *graded reading* surface that grows with the learner.
- **SRS scheduling.** Spaced repetition retains **90%+** vs 20–30% for cramming, on expanding
  intervals (Day 1/3/7/14/30…). ([HSKLord](https://hsklord.com/blog/spaced-repetition-chinese),
  [Hacking Chinese](https://www.hackingchinese.com/an-introduction-to-spaced-repetition-software/))
  You have an SRS (`srsTouch`/`dueWords`) — verify it actually uses expanding intervals, not a flat
  "due today" flag, and surface "X due" far more prominently (it's the highest-retention mechanic
  you own).

> **Recommend (content roadmap):** (1) A persistent **tone trainer** with pitch contours + the
> "3-in-a-row" mechanic. (2) Wire the **Gemini tutor's pronunciation correction into lessons**, not
> just free-talk. (3) A **graded-reading** node type using your existing dialogues + dictionary
> lookups. (4) Confirm SRS intervals are truly spaced.

---

## 7. Sound, motion, animation, transitions — the "feel" layer

Microinteractions "increase the interestingness, likeability, and **learnability** of interfaces"
and are how an app *feels human* — Duolingo's owl celebrating a streak is the canonical example.
Best practice: **functional, subtle, never gratuitous** ("less is more").
([Design Shack](https://designshack.net/articles/ux-design/microinteractions-mobile-ux/),
[Smashing](https://www.smashingmagazine.com/2016/08/experience-design-essentials-animated-microinteractions-in-mobile-apps/))

What you have: SFX (success/bad/complete), optional vibration, a donut "pulse-ok," a shake on wrong
answers, the Siri-orb for the tutor. Solid foundation. Gaps a beginner *feels* (even if they can't
name them):

- **No celebratory "win" moment.** The code literally comments `burst(){ /* no confetti */ }`.
  Duolingo's dopamine comes from *clear, immediate, celebratory feedback after every win.* A
  beginner needs the lesson-complete moment to feel like a small fireworks — XP counting up, a sound,
  a character animation. You disabled the very thing that hooks people. (`canvas-confetti` is even on
  the CDN list and unused.)
- **No mascot / character.** Duolingo (owl), HelloChinese (Lulu) — a recurring character creates
  *emotional connection* and carries the brand. You have 加油 wordmark and "小李" the tutor voice, but
  no on-screen companion guiding a beginner through their first steps.
- **Transitions between views are instant** (`classList.toggle('on')` + `scrollTo(0)`). A subtle
  slide/fade gives spatial continuity ("I moved *forward*") that helps beginners build a mental map.
- **Streak/level-up moments** should be full-screen celebrations, not a toast.

> **Recommend, in priority order:** (1) Re-enable a **lesson-complete celebration** (XP tally +
> confetti + sound). (2) Add a simple **mascot/guide** for onboarding and milestones. (3) Add
> **view transitions** (even 150 ms cross-fades). Keep it subtle — these are seasoning, not the meal.

---

## 8. Retention mechanics — do they "hack and retain attention"?

You have the *machinery* (streak, XP, leaderboard, quests, badges, daily goal). The science says
the magic is in **layering** intrinsic (path/XP) + social (leagues/friends) + **loss aversion**
(streaks + forgiveness via freezes). ([StriveCloud](https://www.strivecloud.io/blog/gamification-examples-boost-user-retention-duolingo),
[UX Collective](https://uxdesign.cc/the-good-the-bad-and-the-ugly-of-duolingo-gamification-3a12f0e80dc7))
Where you fall short of "hooked":

- **No notifications / re-engagement.** This is *the* retention engine for Duolingo (the owl's
  guilt-trip pushes). `ROADMAP` defers push. Without it, a streak can't save itself — the user has
  to *remember* to come back, which beginners won't. Even a daily email/PWA notification would move
  the needle more than most UI polish.
- **Streak freeze exists in data** (`freezes:2`) but isn't a felt, celebrated mechanic. Freezes are
  proven to keep users ~48% longer (your own ROADMAP notes this).
- **Leaderboard requires sign-in and classmates present** — empty for a solo beginner. Duolingo
  fakes winnability with matchmaking leagues. Yours can feel like an empty room.
- **The "win" loop is muted** (see §7). Retention *is* the celebration; a quiet win doesn't form a habit.

---

## 9. Information architecture — do the pages connect, or is there disconnect?

Disconnects I found reading the routing (`go()`):

- **Scenarios live in two homes** (Dashboard "Bonus scenarios" → `practice`; Practice → Scenarios
  tab). Duplicate entry points blur the model.
- **"Practice" is a grab-bag** (Scenarios + Word Review + Speaking) — three unrelated activities
  under one ambiguous label. Word Review (your highest-retention SRS) is hidden behind a tab inside a
  vaguely-named section, instead of being a front-door daily ritual.
- **Writing is split** (Stroke vs Complete) and lives in two nav tiers (sidebar vs mobile "More").
- **Essentials vs Lessons vs Culture** — a beginner cannot predict what's behind each. Essentials
  (time/money/measure words) is arguably *more* foundational than some lessons, yet it's a peripheral
  tab.
- **The Dashboard is doing too many jobs** — KPIs, donut, smart-next, AI CTA, weekly bars, daily
  quests, leaderboard, lesson strip, scenario strip. That's ~8 modules competing for the eye, and
  the *one thing that matters* (start your next lesson) is not visually dominant.

**Information scent** (Don't-Make-Me-Think / IA): each label should let a user *predict* what's
behind it before tapping. "Lessons / Practice / Essentials / Writing" fail that test for a beginner.

---

## 10. Smallest-element → biggest-UI critique (the granular pass you asked for)

**Micro (copy, labels, affordances):**
- "3 activities today" — "activity" is undefined to a newcomer; show the *named* 3 things.
- Lesson cards show "N dialogues · M words" but **no time estimate and no difficulty** — both reduce
  anxiety.
- The lesson modal's mode buttons (`Listening / Roleplay / Dialogue`) have **no recommended order**
  and no "start here" emphasis.
- "Free talk (AI)" button copy inside roleplay is tiny/secondary, yet it's your best feature.
- Empty leaderboard message is good; empty *review* / *no due words* states should funnel to action.
- Settings is **long and flat** (one card, ~12 rows) — group it (Learning / Audio / Appearance).

**Meso (screen layout):**
- Dashboard module ordering should be **reversed by importance**: next-action first, celebration
  second, stats lower. KPIs (streak/level/donut) are *status*, not *action* — they shouldn't own the
  top of the fold.
- Practice/Writing/Profile tab patterns add navigation depth; flatten where possible.

**Macro (system):**
- 9-item nav (§1), no path (§2), login gate before value (§3), choice-screen lessons (§4). These four
  are the structural spine of the beginner's confusion. Fix order: **§1 → §3 → §4 → §2.**

---

## 11. Security & privacy (since you asked)

Architecture is sound per `CLAUDE.md`: Gemini key server-side only (`/api/chat`), Supabase anon key
public-by-design with RLS, service-role unused. Things to verify before the URL goes public:

- **`/api/chat` auth gate (Step 9) — confirm it's actually ON.** If the proxy is open, strangers can
  burn your Gemini quota. The code in `CLAUDE.md` shows `requireUser` *commented out*. **Check the
  deployed route.** This is the one security item that can cost you real money.
- **Rate limiting** is still a TODO — add a per-user daily cap (you already plan minute caps for
  pricing; reuse it). Without it, one shared account can run up a bill.
- **Confirm no secrets in the client bundle:** `git grep -iE "GEMINI_API_KEY|service_role"` over
  `public/` should be empty (the playbook's own checklist).
- **`.env.local` is committed-adjacent** in the repo root — verify `.gitignore` excludes it (it
  should) and that it never entered git history.
- **Supabase RLS** on `profiles`/`progress` — verify policies are live, not just in the SQL file.
- Two large `.mp4` files (~33 MB) sit in the repo root — not a security issue but repo hygiene; keep
  them out of the deploy.

---

## 12. How long will a user actually take to learn (to HSK 2)?

Grounded in the research:
- HSK 1+2 ≈ **~300 words.** Accelerated plans target this in ~4 weeks at high intensity; realistic
  casual pace is longer.
- **30 min/day, consistently** beats 3 h twice a week. At ~30 min/day with your SRS + dialogues +
  tutor, a motivated beginner reaching **functional HSK 2 in roughly 8–14 weeks** is realistic —
  *if the app keeps them coming back daily.* ([Migaku](https://migaku.com/blog/chinese/how-long-to-learn-chinese))
- The binding constraint is **not your content (it's sufficient) — it's daily return rate.** Which
  loops straight back to §3 (activation) and §8 (notifications + celebration). The pedagogy is solid;
  the *habit loop* is what determines whether they finish.

---

## 13. Scorecard vs billion-dollar language apps

Scoring the shipped app against the "best in class" bar (Duolingo / HelloChinese), 1–10:

| Dimension | Score | Notes |
|---|---:|---|
| Visual design / polish | **8.5** | Clean, modern, dark mode, consistent. Genuinely strong. |
| Content depth & quality | **8** | 30 lessons + 38 scenarios + culture + 830 audio. Real substance. |
| AI Tutor (the moat) | **8** | Gemini Live voice is a true differentiator most apps lack. |
| Dictionary | **8** | 124k CC-CEDICT, ranked. Pro-grade. |
| Retention *machinery* (built) | **7** | Streak/XP/leagues/quests/badges all exist. |
| Retention *felt* (working on a beginner) | **4** | Muted wins, no notifications, empty leagues, no mascot. |
| **Navigation / IA** | **3.5** | 9-item nav, overlapping labels, no single path. The core wound. |
| **Onboarding / first-run** | **4** | Primer exists but fires post-login & is skippable; signup-before-value. |
| **Beginner can self-serve to HSK 2** | **4.5** | Content is there; the *journey* to it isn't guided. |
| Mandarin-specific pedagogy (tones/pronunciation) | **5** | One-time primer; no ongoing tone feedback like HelloChinese. |
| Motion / delight / celebration | **5** | Foundation present; the *win moment* is literally disabled. |
| Security architecture | **7.5** | Sound design; verify auth-gate + rate-limit are live. |
| **Weighted overall (beginner lens)** | **≈ 5.5 / 10** | A 9/10 app for *you*; a ~5/10 for the beginner it's meant to convert. |

**The gap between "8.5 polish" and "3.5 navigation" is the entire story.** You built a Ferrari and
hid the steering wheel behind a menu of nine doors.

### What they do that you don't
- One primary surface (the path) → zero "where do I go" decisions.
- Value before signup (try a lesson as a guest).
- Push notifications / re-engagement (the real retention engine).
- Loud, celebratory win moments + a mascot for emotional pull.
- Tone-specific feedback loops (HelloChinese) and graded reading (Du Chinese).
- Matchmade leagues that feel winnable even solo.

### What you do that they don't (your real edges — protect these)
- **A live, voice, correcting AI tutor** with persona/speed/voice choice + a **post-session report
  card** and **mistakes→SRS deck.** Duolingo's "Max" is paywalled and newer; yours is core.
- **Culture as a first-class, vocab-linked section** — a genuine hook generic apps skip.
- **A real 124k dictionary** built in (most course apps send you to Pleco).
- **Stroke practice + "complete the character"** handwriting game.
- **Graded role-play missions** with pass/fail.
- You own the whole stack and the keys — no per-seat Duolingo economics.

---

## 14. Prioritized action list (do in this order)

**Tier 1 — fixes the beginner problem (highest ROI, mostly re-org, low new content):**
1. **Cut primary nav to ~5** and fold Lessons/Essentials/Writing/Culture into a single **Learn path.** (§1)
2. **Let guests do Lesson 1 + the tone primer with no login**; ask for the account *after* the first win. (§3)
3. **Run the tone/pinyin/survival primer on first open, before anything**, login or not. (§3)
4. **Turn the lesson modal into a linear flow** (Study → Listen → Roleplay → Review → ✅), one Continue button. (§4)
5. **Re-enable the lesson-complete celebration** (XP tally + confetti + sound). The win is the habit. (§7)

**Tier 2 — turns "machinery" into "hooked":**
6. **Push / email re-engagement** (even basic PWA notifications). The single biggest retention lever you're missing. (§8)
7. **Make the path the home screen**; demote the KPI dashboard. (§2, §9)
8. **Surface SRS reviews as a daily ritual** ("12 words ready"), not a buried tab. (§6, §9)
9. **Lesson time estimates + difficulty** on every node; cap session length. (§5)
10. **Add a mascot/guide** for onboarding + milestones. (§7)

**Tier 3 — deepen the Mandarin moat:**
11. Persistent **tone trainer** with pitch contours + 3-in-a-row mechanic. (§6)
12. Wire **Gemini pronunciation correction into lessons**, retire browser STT for scoring. (§6)
13. **Graded-reading** node type (comprehensible input). (§6)
14. Group/segment the **Settings** screen; flatten Practice/Writing tabs. (§10)

**Tier 4 — before public launch (security):**
15. **Confirm `/api/chat` auth-gate is ON** + add rate limiting. (§11)
16. Verify RLS live, no secrets in client, `.env.local` never committed. (§11)

---

## 15. What I'd want from you to go even deeper (you offered)

To turn this from "expert-reasoned" into "evidence-backed for *your* users":
1. **Analytics access (PostHog).** Your ROADMAP plans it — if it's live, the funnel data
   (where users drop, which nav items get tapped, lesson-completion rate, where your sister actually
   stalled) would let me replace my inferences with your real drop-off points.
2. **A screen recording / clickthrough of your sister using it** (you have `.mp4`s in the repo —
   if one of those is a session, point me at it and I'll do a heuristic walkthrough frame by frame).
3. **The 7 issues you already spotted** — share them; I'll map them to this framework, dedupe, and
   tell you which are symptoms of the same root cause.
4. **Target user definition** — who is "the beginner"? (Nigerian students per your pricing notes?
   age, device, English level?) Onboarding and copy should be tuned to them specifically.
5. **Whether push/notifications and a guest mode are acceptable** product decisions (some founders
   resist both) — they're my top-2 recommendations, so I want your constraints before planning them.
6. **Live tutor cost ceiling** — to design the right free-tier guest limits without bleeding Gemini quota.

---

## Sources
- [Laws of UX — Hick's Law](https://lawsofux.com/hicks-law/) · [Dovetail — Hick's Law & cognitive overload](https://dovetail.com/ux/hicks-law/)
- [Cognitive load in UX design](https://uxtbe.medium.com/cognitive-load-in-ux-design-692ecfc31785)
- [925studios — Duolingo design breakdown](https://www.925studios.co/blog/duolingo-design-breakdown) · [Tear Them Down — Duolingo gamification for retention](https://tearthemdown.medium.com/product-teardown-duolingo-gamification-for-retention-3a2a2dea1fd2) · [StriveCloud — Duolingo gamification](https://www.strivecloud.io/blog/gamification-examples-boost-user-retention-duolingo) · [UX Collective — good/bad/ugly of Duolingo gamification](https://uxdesign.cc/the-good-the-bad-and-the-ugly-of-duolingo-gamification-3a12f0e80dc7)
- [NextNative — mobile onboarding best practices 2025](https://nextnative.dev/blog/mobile-onboarding-best-practices) · [VWO — mobile app onboarding guide](https://vwo.com/blog/mobile-app-onboarding-guide/)
- [Nibble — benefits of microlearning](https://nibble-app.com/blog/benefits-of-microlearning) · [Arist — microlearning research](https://arist.com/resources/blogs/microlearning-research-benefits-and-best-practices) · [Speach — 8-second attention span](https://speach.me/blog/the-8-second-attention-span-how-visual-micro-learning-is-reshaping-corporate-training)
- [Design Shack — microinteractions in mobile UX](https://designshack.net/articles/ux-design/microinteractions-mobile-ux/) · [Smashing — animated microinteractions](https://www.smashingmagazine.com/2016/08/experience-design-essentials-animated-microinteractions-in-mobile-apps/)
- [Linguasteps — HelloChinese review](https://linguasteps.com/languages/hello-chinese-review-2025-is-this-the-best-way-to-learn-chinese) · [Clozemaster — best apps to learn Chinese](https://www.clozemaster.com/blog/best-apps-to-learn-chinese/)
- [HSKLord — spaced repetition for Chinese](https://hsklord.com/blog/spaced-repetition-chinese) · [Hacking Chinese — SRS intro](https://www.hackingchinese.com/an-introduction-to-spaced-repetition-software/) · [Fluentide — comprehensible input for Chinese](https://fluentide.com/chinese/comprehensible-input) · [Migaku — how long to learn Chinese](https://migaku.com/blog/chinese/how-long-to-learn-chinese)

---

# POST-IMPLEMENTATION RE-RATING (2026-06-28, after build)

Verified against the codebase (build passes, 36 tests pass). Status legend:
✅ applied · 🟡 partial · ⛔ intentionally skipped · ❌ not done.

## A. Audit §14 action list — compliance

| # | Item | Status | Evidence / note |
|---|---|---|---|
| T1.1 | Cut nav to ~5 + fold sections | ✅ | NAV/NAV_MOB = 5 (Learn·Practice·Tutor·Dictionary·Profile); Writing/Culture/Essentials = Explore tiles |
| T1.2 | Guest can do Lesson 1 before signup | ⛔ | Owner vetoed guest mode; signup wall kept |
| T1.3 | Primer first-run before login | 🟡 | Runs first-run, but post-login (no guest mode). Preview + resume added |
| T1.4 | Linear lesson flow | ✅ | `LessonFlow`: Study→Listen→Roleplay→🎉, one Continue button |
| T1.5 | Lesson-complete celebration | ✅ | `Celebrate` + canvas-confetti loaded; burst on finish |
| T2.6 | Push/email re-engagement | 🟡 | `Notify` local daily reminder (Chromium Triggers); real Web Push (VAPID+cron) still TODO |
| T2.7 | Path as home, demote dashboard | ✅ | `paintPath` leads home; stats moved below |
| T2.8 | Surface SRS reviews | ✅ | `paintReviewRitual` banner ("N words ready") |
| T2.9 | Lesson time estimates + difficulty | ✅ | `lessonEst` on every path node |
| T2.10 | Mascot/guide | 🟡 | Pàng Pàng in onboarding; not yet a recurring in-app companion |
| T3.11 | Tone trainer (contours + 3-in-a-row) | ✅ | `ToneTrainer` Explore tile. NOTE: uses TTS audio, not pitch-detected feedback |
| T3.12 | Gemini pronunciation in lessons | 🟡 | "Speak with tutor" launches Live mission mode; in-lesson roleplay still browser-STT |
| T3.13 | Graded reading | ✅ | `Reader` + 3 HSK stories, tap-line-to-hear, tap-word-to-look-up |
| T3.14 | Group Settings; flatten Practice/Writing tabs | 🟡 | Settings grouped ✅; Practice (3) + Writing (2) tabs NOT flattened ❌ |
| T4.15 | /api/chat auth-gate + rate limit | ✅ | `requireUser` active; added per-user 40/min limiter |
| T4.16 | RLS + no client secrets | ✅ | RLS on profiles/progress; client scan clean; .env.local untracked |

**Their 6 personal items:** all ✅ (custom+suggested topics, dashboard greeting, milestones/popups,
onboarding preview+resume, repeat-after-me+slow audio, active-only minute tracking + remaining popup).

## B. Principle vet (does the built app obey the research?)

- **Hick's / Miller's law (≤5 nav):** ✅ now 5 (Material Design: "don't use more than five"). Was 9.
- **One primary surface (path):** ✅ Learn path is the home; "where do I go" decision largely removed.
- **Progressive disclosure:** 🟡 better (folded sections), but Practice/Writing still nest tabs.
- **Microlearning / attention (3–10 min):** ✅ time estimates per node; 🟡 no hard session cap.
- **Safe failure + celebration:** ✅ confetti/milestones alive; encouraging copy.
- **Loss aversion (streak):** 🟡 streak + freeze exist; freeze still not a *felt* celebrated moment.
- **Activation (value in 60s, before signup):** ⛔/🟡 capped by the kept signup wall.
- **Mandarin specificity (tones/pronunciation):** 🟡 tone trainer + reader added; real pitch feedback still TTS-limited.
- **Re-engagement (notifications):** 🟡 client reminder only; true background push needs a server.
- **Microinteractions/transitions:** 🟡 celebrations + path pulse added; view transitions still instant.

## C. Re-rated scorecard (beginner lens)

| Dimension | Before | After | Why |
|---|--:|--:|---|
| Visual polish | 8.5 | 8.5 | consistent new components |
| Content depth | 8 | 8.5 | + reader, tone sets |
| AI Tutor | 8 | 8.5 | topics, lesson wiring, fair minute metering |
| Dictionary | 8 | 8 | unchanged |
| Retention *machinery* | 7 | 8.5 | milestones, reminders |
| Retention *felt* | 4 | 7.5 | celebrations alive, greeting, mascot |
| **Navigation / IA** | 3.5 | 8 | 5-nav + path + folded |
| Onboarding / first-run | 4 | 6.5 | preview+resume+mascot; capped by signup wall |
| Beginner → HSK 2 self-serve | 4.5 | 7.5 | guided path + flow + tones + reading |
| Mandarin pedagogy | 5 | 7 | tone trainer + reader; TTS-limited feedback |
| Motion / delight | 5 | 7.5 | confetti, pulse, mascot (no view transitions yet) |
| Security | 7.5 | 8.5 | verified + rate limit |
| **Weighted overall** | **~5.5** | **~7.6** | the navigation wound is healed |

## D. Where we're going (to reach 8.5–9)

1. **Revisit activation** — a read-only guest preview (tone primer + Lesson 1) without losing the
   "create account to save" wall. Biggest remaining lever; needs an owner decision.
2. **Flatten Practice/Writing** into the Learn hub / path nodes (finish T3.14).
3. **Real pronunciation feedback** — mic pitch detection in the tone trainer; route in-lesson
   roleplay scoring to the Live tutor instead of browser STT.
4. **Real Web Push** (VAPID keys + a Vercel cron) for reliable cross-platform reminders.
5. **View transitions** (150ms cross-fades) for spatial continuity.
6. **Leaderboard winnability** (matchmade leagues) + **streak-freeze as a felt moment**.
7. **Content QA** — bulk re-recording/re-translation of weak audio/glosses (manual, non-code).
8. **Analytics review** — read the PostHog funnel to replace inference with real drop-off data.
