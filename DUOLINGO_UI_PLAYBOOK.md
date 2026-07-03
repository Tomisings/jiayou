# Duolingo UI Playbook → JiaYou (from Mobbin, 547 screens studied)

Source: Mobbin's Duolingo iOS gallery (browsed signed-in, July 2026).
Purpose: the *visual composition* rules Duolingo uses, and exactly how JiaYou adopts each.
Nothing here is built yet — this is the reviewed plan.

---

## 1. The 12 design laws visible across every Duolingo screen

1. **One screen = one job.** Onboarding asks ONE question per screen with the mascot; no
   screen ever mixes two decisions. Whitespace is huge; content sits in the middle third.
2. **The primary button is pinned to the bottom, full-width, and STATEFUL:**
   grey/disabled until the user has made a choice, then instantly green. The user never
   hunts for "what now" — the bottom of the screen always answers it.
3. **Feedback owns the whole footer.** Correct = the entire bottom sheet turns light green
   ("Nicely done!" + CONTINUE). Wrong = the whole footer turns red and TEACHES:
   "Correct Answer: …" + "Meaning: …" (+ an "Explain my mistake" AI button). Color floods,
   never just a toast.
4. **The mascot talks in speech bubbles and carries every transition** — welcome, placement
   result ("let's start at Score 10!"), profile created. Personality replaces UI chrome.
5. **Selection cards, not radio buttons.** Options are big rounded cards; the selected one
   gets a blue tint + blue border; a "RECOMMENDED" pill steers the default.
6. **Everything countable is a colored stat pill.** Lesson end shows 2–3 pills:
   TOTAL XP (yellow) · ACCURACY "AMAZING 100%" (green) · SPEED "BLAZING 0:46" (blue),
   each with an icon, label on top, value below. Then ONE claim button.
7. **Witty, specific praise copy.** "Flawless — 0 mistakes. You're like a pristine,
   freshwater pearl." Never a generic "Good job".
8. **Sections own colors.** Each unit banner (SECTION 2, UNIT 1) is a solid color (blue,
   red, pink…) and the path nodes + illustrations inherit it. Progress feels like moving
   through colored worlds.
9. **The path**: one glowing oversized current node, gold finished nodes, grey locked nodes
   with varied icons (star/book/headphones/chest), greyed character art beside the path
   that gains color when you reach it.
10. **In-exercise chrome is minimal and fixed:** X (quit) + slim progress bar (+ combo
    label) top; exercise fills the middle; answer bank bottom. Audio exercises always pair
    the big blue speaker with a **turtle** (slow) button, and offer "CAN'T LISTEN NOW".
11. **Leaderboard anatomy:** league trophy carousel (locked leagues greyed), top-3 get
    medal-colored rank badges, a green "PROMOTION ZONE" divider, and YOUR row highlighted.
12. **Full-bleed color takeovers for emotional moments.** The streak page is entirely
    orange with a giant flame; year-in-review is full-screen art. Emotion = full-screen
    color, information = white screens.

---

## 2. What JiaYou already has vs. what to adopt

Already matching (from our redesign): one hero action, guided beginner path, mascot
greeting with bubble, celebration overlay + XP count-up, physical buttons, streak
milestones, checklist onboarding, guest-first flow, elevated tutor nav button.

### Adoption list (each row = one small PR, in priority order)

| # | Pattern | Where in JiaYou | Effort |
|---|---------|-----------------|--------|
| 1 | **Stateful bottom CTA in drills**: Check disabled/grey until an answer is selected; sticky at bottom | Listening drill, review recall, Lesson 0 quizzes | S |
| 2 | **Full-footer feedback**: correct = green flooded footer, wrong = red footer showing "Correct answer + meaning" (teach, don't scold) | Listening drill, Lesson 0, end-of-lesson check | S |
| 3 | **Stat pills on lesson-complete**: XP (yellow) · Accuracy (green) · Words (blue) + witty line ("满分! Not a single wrong tone.") | celebrate() overlay | S |
| 4 | **Selection cards + RECOMMENDED pill** | Onboarding path choice, AI tutor mode/level pickers | S |
| 5 | **Turtle slow button** replacing the "Slow/Normal" text buttons | Listening drill, dialogue lines | XS |
| 6 | **Unit color banner**: "LESSON 5 · At the restaurant" colored header chip in lesson modal + lesson cards tinted per chapter group | Lessons view/modal | M |
| 7 | **Panda speech bubbles in onboarding**: 团团 introduces each onboarding step ("Just 3 quick questions before your first lesson!") | Onboard.render | S |
| 8 | **2×2 giant sound tiles** (their "What do you hear?") | Lesson 0 quizzes + listening (already close, enlarge + selected-blue/correct-green states) | S |
| 9 | **Leaderboard: promotion-zone styling** — top-3 medal badges, "you" row highlight (have), green zone divider | Dashboard leaderboard | S |
| 10 | **Full-orange streak takeover page** when tapping the streak KPI (calendar + flame + share) | New sheet from dashboard streak | M |
| 11 | **"Can't listen now"** escape on audio drills (skips audio questions gracefully) | Listening drill | XS |
| 12 | **Scene-setting card** before AI roleplay ("You are at a coffee shop in Beijing. 小李 approaches…") — theirs for Video Call, ours for missions | AI tutor mission start | S |

### Deliberately NOT copying
- Hearts/lives (punitive energy — our beta needs zero friction)
- Gems/shop economy (no currency until monetization)
- Ads screens, Super paywall layouts (post-beta, Paystack phase)
- League system with 10 tiers (our weekly XP board is enough at this scale)

---

## 3. Screen-anatomy references (for when we build each item)

**Exercise screen:** `[X | ████░░░░ progress | boosts]` → prompt ("Tap what you hear") →
big blue speaker + small turtle → answer slots line → word-bank chips (chips leave grey
ghost slots when used) → pinned CHECK (grey→green).

**Wrong-answer footer (red):** ✕ Incorrect → "Correct Answer:" the sentence with the fixed
word underlined → "Meaning:" translation → [EXPLAIN MY MISTAKE] outline button →
CONTINUE red button. (Ours can wire EXPLAIN to /api/chat — one call, huge value.)

**Lesson complete:** full-screen mascot art → one gold adjective ("Flawless") → witty
subline → 3 stat pills → CLAIM XP (blue). Pills: rounded rect, colored border + header
strip with label, white body with icon + value.

**Path node states:** current = 1.4× size, saturated fill, white icon, pulsing halo ring;
done = gold + check; locked = grey with grey icon; chest nodes for rewards mid-unit.

**Streak page:** full orange bg, giant outlined flame with inner gradient flame, huge
number, PERSONAL/FRIENDS tabs, white calendar card below with flame-marked days.

---

## 4. Suggested build order

Phase A (drill feel, ~1 day): items 1, 2, 5, 8, 11
Phase B (reward feel, ~1 day): items 3, 9, plus witty-copy pass on toasts
Phase C (identity & color, ~1-2 days): items 4, 6, 7, 12
Phase D (streak page, ~1 day): item 10

After each phase: run locally, screenshot mobile width, compare against this doc.
