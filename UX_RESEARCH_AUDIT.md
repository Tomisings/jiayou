# JiaYou — Comprehensive UX Research Audit (v2)

**Research only. No code changes were made.** This document diagnoses the app against
published UX/learning-science research, billion-dollar competitor practice, and real
observed user behavior (your sister's beginner test, your tester feedback, your Chinese
teacher's critique). It replaces the earlier audit whose implementation went wrong.

**⚠️ Lesson from last time:** the previous audit failed at the implementation step, not the
research step. The overhaul rewrote navigation + lessons + celebrations in ONE giant commit
and the app "just looked more bad." The rule this time: **each finding below is a separate,
small, testable change. One change → run the app → look at it → keep or revert. Never a
big-bang redesign.** The recommendations are ranked so the highest-impact, lowest-risk items
come first.

---

## 1. Executive summary

**Overall score: 6.8 / 10** against the standard set by Duolingo / HelloChinese.

The app's bones are genuinely good: real HSK-aligned content, per-sentence native audio,
a live voice AI tutor (which HelloChinese and Duolingo *do not have at this quality*),
SRS review, stroke-order writing, culture, dictionary. The engine is strong.

The gap is **the beginner path**. The app was built by an HSK-2 learner (you), so it
assumes HSK-2 instincts. Your sister's session proved it: a true beginner opens the app
and faces a dashboard with 8 content blocks, 9 desktop nav destinations, and no single
obvious "do this first." Duolingo's entire empire is built on the opposite: **one big
button, one obvious next step, value in under 60 seconds.**

| Dimension | Score | One-line reason |
|---|---|---|
| Content quality (HSK 1–2) | 9/10 | Real curriculum, native audio, scene images — better than Duolingo's Chinese course |
| AI Tutor (the moat) | 8/10 | Genuinely differentiating; timer + idle-count issue drags it down |
| Beginner first-hour experience | 4/10 | No guided "start here" path; beginner must self-navigate 9 sections |
| Navigation / IA | 6/10 | Good mobile 5-tab; desktop 9 items violates Hick's Law; sections feel disconnected |
| Dashboard | 5/10 | 8 stacked blocks = cognitive overload; primary action competes with 7 others |
| Writing / character game | 5/10 | Works, but splits by stroke-count halves, not real character structure (teacher is right) |
| Level/progress sync | 5/10 | Practice words & content not gated to the learner's actual lesson progress |
| Gamification & retention loop | 7/10 | Streaks/XP/quests/badges exist; missing notifications, weak "come back tomorrow" pull |
| Polish (motion, sound, states) | 7/10 | Solid after Phases A–D; a few real bugs remain (see §8) |
| Security | 8/10 | Key handling is right; a few hardening items in §9 |

---

## 2. What the science says (and how JiaYou measures up)

### 2.1 Cognitive load — the beginner's working memory is nearly full already
Cognitive Load Theory: working memory holds very few new items; overload = nothing is
retained. For a beginner, *the Chinese itself* consumes almost all available load —
characters, tones, pinyin are all novel. That means **the interface must consume ~zero**.
Research on mobile microlearning explicitly calls for compact single-concept units and
minimal on-screen competition ([PMC: cognitive load management in mobile learning](https://pmc.ncbi.nlm.nih.gov/articles/PMC7417113/),
[Atlantis Press: CLT in mobile micro-learning](https://www.atlantis-press.com/article/25863967.pdf)).

**JiaYou today:** inside a lesson, load is well-managed (one dialogue line at a time —
good). *Around* the lesson, it is not: the dashboard shows streak + level + goal donut +
smart-next + AI CTA + weekly chart + plan + leaderboard + continue-learning + bonus
scenarios before the user scrolls past one screen. A beginner literally cannot tell which
one matters. **Verdict: fails at the shell level, passes at the activity level.**

### 2.2 Hick's Law & Miller's Law — choice count is decision time
More choices = slower decisions; 3–5 bottom tabs is the industry guidance, "one primary
action per screen" is the rule of thumb ([NN/g on Hick's Law](https://www.nngroup.com/videos/hicks-law-long-menus/),
[IxDF](https://ixdf.org/literature/article/hick-s-law-making-the-choice-easier-for-users),
[Material Design navigation](https://m2.material.io/design/navigation/understanding-navigation.html)).

**JiaYou today:** mobile = 5 tabs ✓ (correct). Desktop sidebar = **9 items**, all visually
equal ✗. Dashboard = ~8 competing calls to action ✗. Nothing tells a new user the intended
order (Lessons → Practice → Tutor). **The fix is not removing features — it's establishing
hierarchy: one hero action, everything else visually subordinate.** (The failed overhaul
tried to *remove/merge* sections; that's why it felt worse. Keep the sections; fix the
emphasis.)

### 2.3 Attention span & session design
Average sustained attention on mobile is measured in single-digit minutes; micro-sessions
of 2–5 minutes with a visible finish line outperform long open-ended ones
([SSRN: microlearning neurobiological foundations](https://papers.ssrn.com/sol3/Delivery.cfm/822352cc-85f0-48c0-9510-a5db3dfe624d-MECA.pdf?abstractid=5563833&mirid=1)).
Duolingo lessons are ~3 minutes with a progress bar always visible.

**JiaYou today:** lessons have 4 dialogues + drills with no visible "you are 2/7 through
this lesson" progress bar at the top, and no explicit session end-point ("that's today's
5 minutes — done!"). Review sessions are capped at 10 cards ✓ (good). **Add a persistent
in-activity progress bar and an explicit session-complete moment everywhere.**

### 2.4 The Hook Model & loss aversion — why Duolingo retains
Duolingo's documented mechanics: streak loss-aversion (7-day streak → 3.6× long-term
retention), streak freezes (−21% churn), leaderboards (+40% engagement), badges (+30%
completion), and **coordinated push notifications** as the trigger
([925studios teardown](https://www.925studios.co/blog/duolingo-design-breakdown),
[orizon.co gamification numbers](https://www.orizon.co/blog/duolingos-gamification-secrets),
[justanotherpm on streak psychology](https://www.justanotherpm.com/blog/the-psychology-behind-duolingos-streak-feature)).

**JiaYou today:** you have streaks, freezes, XP, weekly leaderboard, quests, badges — the
*internal* loop is nearly complete. What's missing is the **external trigger**: nothing
brings a user back who forgot. Push notifications (PWA) / email reminders are the single
biggest missing retention lever. Also missing: the *emotional* streak moment — Duolingo
celebrates day 3, day 7, day 30 with full-screen fanfare; JiaYou's streak is a passive
number on a KPI card.

### 2.5 Onboarding — time-to-value
Best practice: user experiences the core value (completing real learning) within the
first minutes; account creation and preference questions come *after* the first win, not
before; 3–7 steps max ([UserGuiding Duolingo onboarding teardown](https://userguiding.com/blog/duolingo-onboarding-ux),
[Appcues mobile onboarding guide](https://www.appcues.com/blog/essential-guide-mobile-user-onboarding-ui-ux)).
Duolingo famously makes you finish a lesson *before* asking you to sign up.

**JiaYou today:** onboarding fires **after first sign-in** ([app.js:1133](public/js/app.js#L1133)) —
i.e., the wall comes *before* the value. A visitor must authenticate with Google before
tasting a single lesson. This is backwards versus every successful learning app and is
probably the #1 conversion killer for the app-store launch. **Recommendation: let anyone
play Lesson 1 anonymously (localStorage already supports it); prompt sign-in at the first
natural save-your-progress moment (end of Lesson 1 or first streak).**

### 2.6 Spacing & retrieval — the learning engine
Spaced repetition + retrieval practice (testing effect) are the two most robust findings
in learning science. **JiaYou already implements both** (SRS boxes, recall mode, mistakes
deck from real tutor errors — the mistakes deck is genuinely better than what Duolingo
offers). ✓ Keep.

---

## 3. Competitor comparison — what they do that we don't / what we do that they don't

### They do, we don't
| Practice | Duolingo | HelloChinese | JiaYou | Impact |
|---|---|---|---|---|
| Value before sign-up | ✓ | ✓ | ✗ (login first) | **Critical** |
| Single linear "path" the beginner just follows | ✓ (the whole app IS the path) | ✓ (course spine) | ✗ (9 equal sections) | **Critical** |
| Push/email reminders | ✓ | ✓ | ✗ | **High** |
| Dedicated pinyin + tones foundation course before Lesson 1 | ~ | ✓ (3 pronunciation lessons) | ✗ (assumes pinyin) | **High** — your sister's exact problem |
| In-lesson progress bar with % complete | ✓ | ✓ | ✗ | High |
| Streak milestone celebrations (day 3/7/30 full-screen) | ✓ | ✓ | ✗ (passive number) | Medium |
| Graded stories / extensive reading | ✓ | ✓ (1000+ stories) | ✗ | Medium (later) |
| Tone-pair drills with visual pitch feedback | ✗ | ✓ | ✗ | Medium |
| Offline lessons | ✓ | ✓ | ~ (PWA shell only) | Low for web beta |

### We do, they don't (protect these — they're the moat)
- **Live voice AI tutor with a real conversation, corrections, and a session report card.**
  Neither competitor has this. Duolingo's "Video Call with Lily" is scripted; ours is open.
- **Mistakes → review deck**: real errors from your own tutor conversations become SRS cards.
- Native per-sentence audio on *every* dialogue line + scene illustrations.
- Cultural Passport with seals/quizzes — richer than either competitor's culture content.
- Full CC-CEDICT dictionary (124k entries) built in.
- Number/time/money interactive trainers (Essentials) — HelloChinese has nothing equivalent.

Sources: [Migaku Duolingo Chinese review](https://migaku.com/blog/chinese/duolingo-chinese-review-vs-alternatives),
[FluentU HelloChinese review](https://www.fluentu.com/blog/reviews/hellochinese/),
[AllLanguageResources](https://www.alllanguageresources.com/hellochinese-review/).

### What users complain about in competitors (opportunities)
- **Duolingo Chinese**: no grammar explanations, robotic audio, weak tones, no vocab list to
  review, useless for actual conversation. → JiaYou already beats it on all five; *say so*
  in app-store marketing.
- **HelloChinese**: paywall pressure, content stops ~HSK 4, listening too slow at upper levels.
- **Common to all** (Reddit r/ChineseLanguage recurring themes): apps don't produce
  *speaking* ability. → The AI tutor is the direct answer; it should be the centerpiece of
  the pitch.

---

## 4. The beginner problem, precisely (your sister's session, diagnosed)

A zero-knowledge beginner needs, in order: **(1) what is pinyin, (2) the four tones,
(3) hello/thank-you, (4) a first win.** JiaYou currently offers no step (1) or (2) —
Lesson 1 opens with dialogue in characters+pinyin and assumes the user can already read
pinyin. Everything a beginner sees (nav labels like "Essentials", "Practice", "Culture")
requires context they don't have yet.

**Recommended shape (small, additive — not a redesign):**
1. A **"Start here — Pinyin & Tones"** mini-course (3 short units: pinyin sounds, the 4
   tones with audio minimal pairs, tone marks) that appears as Lesson 0 for anyone whose
   placement = beginner. HelloChinese's equivalent is the single most-praised beginner
   feature it has.
2. Placement already exists in onboarding ✓ — use its result to actually *change the home
   screen*: beginner sees ONE card ("Continue: Pinyin & Tones — 3 min"), not eight blocks.
3. First-session tooltips are NOT needed if the hierarchy is right (tooltip tours test
   poorly; users skip them).

---

## 5. Page-by-page critique (smallest element → biggest)

### Dashboard — 5/10
- **Too heavy** (your instinct is correct and research-backed). 8 blocks compete. Keep all
  the data, change the hierarchy: hero = smart-next CTA (one big continue button), second =
  AI tutor CTA, everything else (weekly chart, leaderboard, bonus scenarios) collapses
  below the fold or into Profile→Stats.
- **Real bug:** [index.html:90](public/index.html#L90) — `<\h2>` instead of `</h2>`
  (malformed close tag on "This week's leaderboard").
- KPI cards: "Level" card shows `Lv 1` under a label "Level" — redundant; that slot could
  show *words learned* (a number that grows daily = better motivation).
- Greeting is generic ("Good to see you here"); it should carry the streak emotion
  ("Day 4 🔥 — don't break it now") — loss aversion belongs *here*.

### Lessons — 7/10
- Content and per-line audio are excellent.
- Missing: persistent progress bar inside a lesson (see §2.3).
- Lesson list: locked lessons look almost identical to unlocked at a glance — increase the
  locked-state contrast and show *why* locked ("Finish Lesson 3 to unlock").
- End-of-lesson check ✓ (good, C2). But passing it should be a *moment* (full-screen
  celebration + "next lesson unlocked"), not a toast.

### AI Tutor — 8/10 (the crown jewel; two real issues)
- **Timer counts wall-clock, not conversation.** Confirmed in code:
  [app.js:1476-1484](public/js/app.js#L1476-L1484) — `_tickUsage` measures
  `Date.now() - _usedStart` continuously from connect. A user who pauses to think is
  billed for silence. Your plan is right and cheap to build: accumulate time only while
  `this.listening || this.speaking` (mic open or tutor audio playing), pause the meter
  otherwise. This also makes the free 10 minutes *feel* generous — the same minutes now
  buy 2-3× the conversation. **Cost note:** Gemini bills your input audio whether or not
  the user is talking IF the mic streams continuously — but you already use push-to-talk,
  so idle time costs you ~nothing. Counting idle against the user is pure lost goodwill.
- The countdown badge ("● Live · 6:12 left") induces time anxiety during a *speaking*
  exercise — the worst place for it. Show it subtly (dim), and only turn red under 2 min.
- Report card, mistakes→SRS, suggestions ✓ — keep exactly as is.

### Practice / Word review — 5/10 (the level-sync bug)
- **Confirmed in code:** [app.js:721](public/js/app.js#L721) `WORDLEVEL()` filters only by
  HSK *level* (1 vs everything), and [app.js:762-764](public/js/app.js#L762-L764)
  `startReview` tops up with `WORDLEVEL().filter(w=>!S.srs[w.w]).slice(0,10…)` — i.e., the
  first N unseen words of the *entire level*, regardless of which lesson the learner has
  reached. A user on Lesson 2 gets Lesson 15 vocabulary. **Fix: gate new-word candidates
  to words from completed/current lessons** (lesson → word mapping already exists in
  LESSONS data). Same gating should apply to listening drills and the writing game's
  default pool.
- Recognise/Recall split ✓. Weak-first ordering ✓. Mistakes deck ✓.

### Writing / Complete-the-character — 5/10 (your teacher is right)
- **Confirmed in code:** [app.js:846-853](public/js/app.js#L846-L853) — the "given" and
  "quiz" halves are `strokes.slice(0, n/2)` / `slice(n/2, n)`: a raw stroke-count split
  that usually cuts *through the middle of a component*. Pedagogically the split should
  follow the character's **structure**: left/right (好 → given 女, write 子),
  top/bottom (茶 → given 艹, write 木+人), enclosure (国 → given 囗, write 玉), etc.
  Research supports this strongly: learners taught with component/radical grouping show
  measurably better recall (Xu, Chang & Perfetti 2014, Modern Language Journal; see
  [Hacking Chinese on components](https://www.hackingchinese.com/the-building-blocks-of-chinese-part-2-basic-characters-components-and-radicals/),
  [Sinosplice structural patterns](https://www.sinosplice.com/life/archives/2017/05/10/learn-the-structural-patterns-of-chinese-characters)).
- **How to build it without a rewrite:** cnchar (already loaded from CDN) exposes
  radical/structure data; alternatively ship a small static map for the ~300 HSK 1–2
  characters (`{char: {structure:'left-right', split: strokeIndex}}`) — a one-time data
  task, generated from the Make-Me-A-Hanzi decomposition database. Then alternate which
  component the learner writes (your teacher's "if they wrote the top, next show the
  bottom") and add levels: half-complete → full character from memory.
- UI polish: the two boxes (given/quiz) read as equal siblings; visually merge them into
  ONE character frame with the given part ghosted in grey inside the same square — that's
  how it looks in every native workbook (米字格), and it will immediately read as
  "premium" to your teacher.

### Essentials — 7/10. Trainers are strong; discoverability is poor (buried in "More" on
  mobile). Consider surfacing number/time trainers as daily-quest targets so they're pulled
  into the loop rather than waiting to be found.

### Dictionary — 7/10. Pure DB search ✓. Add: recent-searches list (empty state currently
  wasted), and clickable characters in results → HanziWriter animation (connects Dictionary
  → Writing; today the sections feel disconnected — this is the cheapest "seamless
  connection" win).

### Culture — 8/10. Best-designed section. Quizzes + seals ✓. Free-tier sampler plan ✓.
  Only note: it's invisible to the beginner funnel; add one culture card to the dashboard
  rotation ("Did you know…" teaser).

### Profile — 7/10 post-tabs. Fine. The Level selector is still user-facing
  ([app.js:1198](public/js/app.js#L1198) reads/writes `S.settings.level`); level should be
  *earned* (placement or lesson completion), or at minimum switching to Lv 2 shouldn't
  unlock Lv-2 content without the Lv-1 check.

### Cross-cutting polish (small things that add up to "premium")
- Motion: transitions between views are instant/none — a 150–200ms fade+slide on view
  change is the single cheapest "expensive feel" upgrade. Respect `prefers-reduced-motion`.
- Sound: correct/complete SFX exist ✓; add ONE signature sound for lesson-complete
  (Duolingo's chime is a brand asset).
- Haptics on mobile ✓ (exists).
- Empty/loading states done in D1 ✓.
- Typography: pinyin size/contrast is inconsistent between views (fine in lessons, small in
  review cards) — beginners *live* on pinyin; audit it to one consistent scale.

---

## 6. How long will a user take to learn to HSK 2 with this app?

Published estimates: HSK 1 ≈ 50–100 hours; HSK 2 ≈ 100–120 additional hours
([HSKStory](https://hskstory.com/guides/how-long-to-pass-hsk),
[Migaku timeline](https://migaku.com/blog/chinese/how-long-to-learn-chinese)).
At the app's natural cadence (15–20 min/day: one lesson chunk + one review + a few tutor
minutes), that's **HSK 1 in ~3–4 months, HSK 2 in ~8–12 months total** — honest and worth
stating in marketing ("15 minutes a day → basic conversations in 3 months"). The AI tutor
compresses the *speaking* timeline specifically, which is the skill other apps fail to
deliver — measurable differentiation.

---

## 7. Retention gaps ranked (what actually brings users back)

1. **Notifications/reminders** (PWA push or email) — the missing external trigger. Biggest lever.
2. **Value before sign-in** — remove the login wall in front of Lesson 1.
3. **Streak emotion** — milestone celebrations, streak-at-risk state on the dashboard greeting.
4. **Talk-time-only tutor metering** — turns the #1 complaint into a delight ("the timer
   only counts while we're actually talking").
5. Daily quest surfacing on the dashboard hero (exists, but buried in the plan card).

---

## 8. Confirmed bugs found during this audit (fix regardless of any redesign)

1. [index.html:90](public/index.html#L90) — `<\h2>` malformed closing tag.
2. AI tutor usage timer counts idle time ([app.js:1476-1484](public/js/app.js#L1476-L1484)).
3. Review "new word" top-up ignores lesson progress ([app.js:762-764](public/js/app.js#L762-L764)).
4. Writing game component split is stroke-count-based, not structural ([app.js:846-853](public/js/app.js#L846-L853)).
5. Profile Level selector can jump a user to Lv 2 content without completing Lv 1 gate
   ([app.js:1198](public/js/app.js#L1198)) — verify B2's guard actually blocks content, not just the label.
6. Onboarding only fires after sign-in ([app.js:1133](public/js/app.js#L1133)) — by design
   today, but it inverts the value-first principle (§2.5).

---

## 9. Security check (quick pass — status good)

✓ Gemini keys server-side only; ephemeral tokens for Live; `/api/chat` proxied.
✓ Supabase anon + RLS; service-role not shipped.
✓ Usage quota enforced server-side (`/api/live-token` checks before issuing a token) —
important: keep the *server* as the source of truth when you switch to talk-time metering
(client reports talk seconds → server must sanity-cap them, e.g. reported seconds cannot
exceed wall-clock elapsed, or a modified client could claim 0 usage forever).
△ To-do before app-store/public launch: rate-limit `/api/chat` per user (roadmap item
already noted), add a Content-Security-Policy header (CDN scripts make this fiddly but
valuable), and confirm Supabase redirect URLs have no wildcards.

---

## 10. Prioritized roadmap (each row = ONE small PR, test, then next)

| # | Change | Effort | Impact | Risk |
|---|---|---|---|---|
| 1 | Fix the 4 confirmed code bugs (§8: typo, level-selector guard) | XS | Med | None |
| 2 | Tutor timer → count talk-time only (+ server sanity cap) | S | **High** | Low |
| 3 | Gate review/practice new words to lesson progress | S | **High** | Low |
| 4 | Dashboard hierarchy: one hero CTA, demote chart/leaderboard below fold | S | **High** | Med — do it as CSS/order change, NOT a rebuild |
| 5 | Let visitors play Lesson 1 before sign-in; prompt at first save moment | M | **Critical for launch** | Med |
| 6 | "Start here: Pinyin & Tones" mini-course (Lesson 0 for beginners) | M | **Critical for beginners** | Low — pure content addition |
| 7 | In-lesson progress bar + lesson-complete celebration moment | S | High | Low |
| 8 | Writing game: structural split via decomposition data (~300 chars) + 米字格 single-frame UI | M | High | Med |
| 9 | Streak milestones + streak-at-risk greeting | S | Med | Low |
| 10 | View-transition motion (150ms) + pinyin type-scale audit | S | Med | Low |
| 11 | Dictionary → Writing/SRS cross-links (recent searches, tap-char-to-animate) | S | Med | Low |
| 12 | PWA push notifications (needs backend) — schedule after launch | L | High | Med |

**Do not** start item 4 or 5 in the same commit as anything else. That is exactly the
failure mode of the last overhaul.

---

## 11. Ideas you hadn't listed (from the research, for later consideration)

- **Graded micro-stories** (HelloChinese's 1000 stories are its stickiest paid feature) —
  even 10 six-line HSK-1 stories with tap-word glosses would add a "reading" pillar.
- **Tone-pair drill** with recorded-vs-native pitch comparison — the #1 thing reviewers say
  Duolingo lacks for Chinese; you already have STT + audio infrastructure.
- **"Why this answer" grammar notes on wrong drill answers** — a HelloChinese signature.
- Weekly recap email ("You learned 23 words this week") — retention + shareable.
- A tiny **first-week checklist** on the dashboard for new users (research: checklists
  outperform tutorial tours) — 5 items: finish Lesson 1, meet your tutor, review 10 words,
  write your first character, set your daily goal.
