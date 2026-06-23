# JiaYou (加油) — Product Roadmap to 10/10

A plan to take the app from a polished HSK 1–2 learning tool (**~7/10**) to a fun,
sticky, differentiated product. Built around fixing what's broken, adding the
**motivation loop** (the thing that makes users come back daily), giving true
beginners an **onboarding win**, and adding **Chinese culture** as a unique hook.

> The whole app except the AI Tutor runs on free tiers (~$0). The AI Tutor's
> 5‑min/day free cap controls cost. See pricing notes in chat history.

---

## Current rating (baseline)

| Area | Score | Notes |
|---|---|---|
| Visual design / polish | 9/10 | Clean, modern |
| AI Tutor (Gemini Live voice) | 8/10 | The moat |
| Dictionary (124k CC‑CEDICT, ranked) | 8/10 | Fast, good relevance |
| Lessons content (HSK 1–2) | 6/10 | Good but "wall of dialogues", no unlock/intro |
| Listening / Writing / Stroke game | 7/10 | Nice variety, underused |
| **Roleplay** | **3/10** | Voice broken (browser STT) |
| **Streak / progress / gamification** | **3/10** | Weak + inconsistent |
| Onboarding / first run | 2/10 | No pinyin/tone primer, drops into HSK cold |
| Analytics | 0/10 | Flying blind |
| Culture | 0/10 | Not present — opportunity |

**Known bugs/mistakes to fix**
1. Roleplay uses the browser `SpeechRecognition` (zh‑CN), which fails on many
   phones → "it doesn't hear me". The AI Tutor (Gemini Live) was never wired into roleplay.
2. AI Tutor sessions don't call `bumpActivity` → talking doesn't keep your streak.
3. No progression gating — everything unlocked at once.
4. No onboarding for absolute beginners.

---

## Phase 1 — Fix what's broken + see your users  *(in progress)*

1. **Fix roleplay** → text‑first and reliable; live interim transcription; mic as an
   optional bonus that fails gracefully. (Longer term: unify roleplay onto the Gemini engine.)
2. **Make the streak real** → AI Tutor + every activity counts; add an **XP system**
   (XP per lesson/review/roleplay/tutor minute), show **Level + XP**; daily‑goal
   celebration; (later) streak **freeze**.
3. **PostHog analytics** → track screens, drop‑off, lesson completion, AI‑Tutor usage,
   roleplay, sign‑ins. Key injected from env; no‑ops if absent.

## Phase 2 — The motivation loop (the 7→9 jump)

4. **XP everywhere** — visible XP + levels; progress bars.
5. **Progression / unlock path** — lessons unlock as you complete the previous one +
   a short quiz; a visual "path" like Duolingo.
6. **Daily quests** — "1 lesson · review 10 words · talk 2 min" → bonus XP.
7. **Leaderboard** — weekly XP league among signed‑in users (Supabase table + screen),
   matchmaking so it feels winnable.
8. **Streak freeze + milestones** — loss‑aversion done right (freeze users stay ~48% longer).

## Phase 3 — Onboarding & faster learning

9. **First‑run primer** — pinyin & the 4 tones, ~10 survival phrases (你好/谢谢/…),
   a 60‑second "you can already say this" win before HSK.
10. **Placement** — "New to Chinese?" vs "I know some" routing.
11. **Smarter reviews** — surface weak words; tie SRS into daily quests.

## Phase 4 — Culture (differentiator + fun)

12. **Culture section** — bite‑size, gamified cards tied to vocab + an AI‑Tutor
    "talk about this" prompt, so culture feeds language:
    - **Festivals**: 春节 Spring Festival, 中秋节 Mid‑Autumn, 端午节 Dragon Boat, Lantern, 清明 Qingming
    - **Food**: 饺子 dumplings, 火锅 hotpot, regional dishes, table etiquette
    - **Everyday**: 红包 red envelopes, numbers & luck (8 good / 4 unlucky), tea, 生肖 zodiac, gift etiquette
    - **Slang**: 加油!, 666, common spoken/internet expressions
    - **Characters**: radicals & the stories behind common characters

---

## Build order
Phase 1 first (fixes embarrassing bugs **and** PostHog tells us what to build next),
then Phase 2 (biggest retention lever), then Phase 3, then Phase 4 (the hook).

## Analytics events (Phase 1 baseline)
`app_open`, `screen` (per view), `sign_in`, `lesson_complete`, `dialogue_play`,
`review_session`, `roleplay_start`, `roleplay_done`, `ai_tutor_start`,
`ai_tutor_end` (with seconds), `dictionary_search`, `streak_milestone`.
