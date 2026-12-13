# Duolingo French Clone

A full-stack, gamified **French language learning web application** built with **Next.js 16 (App Router, TypeScript, Tailwind CSS v4)** and **FastAPI + SQLAlchemy + SQLite**. Features Duolingo's dark slate-teal theme, an interactive zig-zag Learning Path, animated character cast, Web Audio sound effects, French Web Speech TTS, 6 exercise types, a 5-step post-lesson celebration chain, multi-player accounts, Emerald League leaderboards, Quests, Achievements, and a Shop.

---

## Architecture

```text
ArcFront_Duolingo/
├── backend/                     # FastAPI + SQLAlchemy + SQLite REST API
│   ├── requirements.txt
│   └── app/
│       ├── main.py              # FastAPI app, CORS, startup table creation & seeding
│       ├── database.py          # SQLite engine & SessionLocal dependency
│       ├── dependencies.py      # Multi-user resolution (?user_id / X-User-Id header)
│       ├── models.py            # 10-table SQLAlchemy ORM schema
│       ├── schemas.py           # Pydantic v2 request/response schemas
│       ├── seed.py              # Idempotent French course & gamification seeder
│       └── routers/
│           ├── auth.py          # POST /api/auth/login-or-register
│           ├── learning.py      # /api/path, /skills/*/next-lesson, /guidebook, /lessons/*/complete
│           └── gamification.py  # /api/user, hearts, /leaderboard, /achievements, /debug/advance-day
└── frontend/                    # Next.js 16 + React 19 + Tailwind CSS v4
    └── src/
        ├── app/
        │   ├── page.tsx                 # Learning Path (/)
        │   ├── welcome/page.tsx         # Landing & Multi-player Auth (/welcome)
        │   ├── lesson/[skillId]/page.tsx# Distraction-free Lesson Player
        │   ├── leaderboard/page.tsx     # Emerald League Standings
        │   ├── profile/page.tsx         # Profile Stats & Achievements
        │   ├── quests/page.tsx          # Monthly & Daily Quests
        │   └── shop/page.tsx            # Hearts Refill, Power-Ups & Super Preview
        ├── components/
        │   ├── layout/                  # AppShell, LeftSidebar, RightSidebar
        │   ├── learn/                   # LearnView (zig-zag path & skill popovers)
        │   ├── lesson/                  # 5 exercise widgets, animated cast, cheer & post-lesson flow
        │   └── ui/                      # TactileButton, LoadingScreen, AuthModal, GuidebookModal, Icons
        ├── context/UserContext.tsx      # Session persistence (activeUserId), auth, toasts, theme
        └── lib/
            ├── api.ts                   # Typed API client with ?user_id & X-User-Id forwarding
            ├── sounds.ts                # Zero-dependency Web Audio API sound synthesizer
            └── tts.ts                   # French speech synthesis (fr-FR, normal & 0.65x slow)
```

---

## SQLite 10-Table Schema (`backend/app/models.py`)

| Table | Purpose |
| :--- | :--- |
| `users` | Learner profiles (`username`, `display_name`, `streak_count`, `total_xp`, `daily_xp`, `hearts`, `gems`, `hearts_updated_at`) |
| `courses` | Course metadata (`French`, `flag_code="fr"`) |
| `units` | Ordered course units with color theme and JSON guidebook notes |
| `skills` | Ordered skill nodes per unit (`total_lessons`, `xp_reward`, `icon_name`) |
| `lessons` | Ordered lessons inside each skill |
| `exercises` | Typed exercises (`multiple_choice`, `word_bank`, `match_pairs`, `fill_blank`, `type_answer`, `complete_chat`) |
| `user_skill_progress` | Per-user skill unlock status, `completed_lessons`, `crowns`, `is_completed` |
| `achievements` | Seeded achievement definitions (`Wildfire`, `Sage`, `Scholar`, `Sharpshooter`, `Champion`, `Early Bird`) |
| `user_achievements` | Unlocked achievement records per user with timestamps |
| `leaderboard_entries` | Seeded Emerald League peer competitors merged dynamically with live `users` rows |

---

## Features Implemented

- **French Course Path (`/`):** 3 units (*Order at a café*, *Greet new people*, *Talk about travel & daily life*), 7 skills, 14 fully seeded lessons, circular SVG progress rings, Guidebook modal with word hints and audio playback, and animated mascot nodes.

---

## API Endpoints

All user-scoped endpoints accept an optional `?user_id=<id>` query parameter (or `X-User-Id` header), defaulting to `1` (`Nayamat`).

| Method | Endpoint | Parameters / Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | Health check returning `{"status": "ok"}`. |
| `POST` | `/api/auth/login-or-register` | `{"username", "display_name?", "is_signup"}` | Logs into an existing learner profile or creates a fresh beginner profile (`0 XP`, `5` hearts, `500` gems). |
| `GET` | `/api/path` | `?user_id` | Returns full French course → units → skills hierarchy with per-user unlock and lesson progress. |
| `GET` | `/api/skills/{skill_id}/next-lesson` | `skill_id`, `?user_id` | Returns the next incomplete lesson and its exercises for the given skill. |
| `GET` | `/api/skills/{skill_id}/guidebook` | `skill_id` | Returns unit key phrases, word hints, and grammar tip notes for the skill's unit. |
| `POST` | `/api/lessons/{lesson_id}/complete` | `lesson_id`, `?user_id`, `{"xp_earned", "mistakes_count"}` | Awards XP, increments streak if new day, advances skill progress, unlocks next skill/achievements. |
| `GET` | `/api/user` | `?user_id` | Returns the active learner profile with passive heart regeneration applied. |
| `POST` | `/api/user/lose-heart` | `?user_id` | Decrements `hearts` by `1` (minimum `0`) and updates `hearts_updated_at`. |
| `POST` | `/api/user/refill-hearts` | `?user_id`, `{"method": "gems" \| "practice"}` | Refills all 5 hearts for `350` gems or adds `+1` heart via free practice. |
| `POST` | `/api/user/claim-quest-gems` | `?user_id` | Awards `+20` gems when opening the post-lesson daily quest treasure chest. |
| `GET` | `/api/leaderboard` | `?user_id` | Returns Emerald League standings combining all real `users` rows and mock peers sorted by XP. |
| `GET` | `/api/achievements` | `?user_id` | Returns all seeded achievements with `is_unlocked` status for the active user. |
| `POST` | `/api/debug/advance-day` | `?user_id` | Shifts `last_active_date` back 1 day and resets `daily_xp` for testing streak increments. |
- **Distraction-Free Lesson Player (`/lesson/[skillId]`):**
  - Animated progress bar turning `#FFC800` gold with a `"5 IN A ROW"` badge, live Hearts counter with shake animation, Exit confirmation modal, and Out-of-Hearts refill modal.
  - **6 Exercise Types:** Visual café cards & multiple choice, listening & translation word bank (normal + `0.65x` slow turtle audio), match pairs (green lock / red shake + heart loss), fill-in-the-blank, complete-the-chat, and French sentence builder (`USE KEYBOARD` / `USE WORD BANK` toggle with accent pills).
  - **Full Animated Cast & Interstitials:** Flat-vector SVG characters (`lily`, `lin`, `zari`, `vikram`, `junior`, `bea`, `duo`) and Duo mid-lesson cheer interstitials (`"Cool! 5 in a row!"`, `"Let's make this a bit harder!"`).
  - **5-Step Post-Lesson Celebration Chain:** Lesson Complete + interactive 4-column `REVIEW LESSON` scorecard modal, French Score unlock podium, Daily Streak flame drop + weekly calendar, Streak Goal commitment, and Daily Quest XP bar + Gem Chest reward.
- **Multi-Player Accounts & Session Isolation:**
  - Evaluators landing on `/` enter immediately as the seeded demo learner **Nayamat** (`user_id=1`).
  - Signing up via `/welcome` (`POST /api/auth/login-or-register`) creates an isolated learner starting at `0 XP`, `0` streak, `5` hearts, `500` gems, and Lesson `1` of `3`.
  - Log Out buttons in the Left Sidebar (`MORE` → `LOG OUT`) and `/profile` clear `activeUserId` and route to `/welcome`.
- **Secondary Pages:** Emerald League (`/leaderboard` with Promotion/Demotion zone dividers), Profile & Achievements (`/profile`), Quests (`/quests`), and Shop (`/shop` with Hearts refill, Streak Freeze, Double or Nothing, and Super Duolingo modal).

---

## Local Setup

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

On startup, FastAPI automatically creates all 10 SQLite tables in `backend/duolingo.db` and seeds the French course, achievements, leaderboard peers, and default learner (`Nayamat`).

- API base URL: `http://localhost:8001/api`
- Interactive Swagger docs: `http://localhost:8001/docs`

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
# Configure API base URL (optional; defaults to http://localhost:8001/api)
echo "NEXT_PUBLIC_API_URL=http://localhost:8001/api" > .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Deployment (Render + Vercel)

### Backend on Render
1. Create a new **Web Service** on [Render](https://render.com) pointing to this repository with **Root Directory** set to `backend`.
2. **Build Command:** `pip install -r requirements.txt`
3. **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. CORS in `backend/app/main.py` is preconfigured for `http://localhost:3000` and `https://*.vercel.app`.

### Frontend on Vercel
1. Import this repository in [Vercel](https://vercel.com) with **Root Directory** set to `frontend`.
2. Add the environment variable:
   - `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com/api`
3. Deploy — Vercel builds the Next.js 16 production bundle (`npm run build`).
