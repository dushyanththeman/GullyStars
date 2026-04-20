# GULLY STARS ⚡

> **Your game. Your ground. Your glory.**

A mobile-first web platform for grassroots sports teams. Gully Stars replaces the WhatsApp groups, Excel spreadsheets, and scattered screenshots that grassroots teams currently use — with a single platform where captains manage squads, organisers run tournaments, players track their stats, and fans follow the action.

Built as the Flavar founding engineer challenge. 72 hours. Three sports. Four user roles. One platform.

---

## Table of Contents

- [What is Gully Stars](#what-is-gully-stars)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Features](#features)
- [User Roles](#user-roles)
- [Key Screens](#key-screens)
- [AI Integration](#ai-integration)
- [Local Setup](#local-setup)
- [Default Accounts](#default-accounts)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Design System](#design-system)
- [Tradeoffs & Decisions](#tradeoffs--decisions)
- [What I'd Build Next](#whatid-build-next)
- [How I Used AI](#how-i-used-ai)

---

## What is Gully Stars

Grassroots sports teams have no good home. WhatsApp for training updates. Spreadsheets for fixtures. Nothing for memories or stats. Gully Stars fixes that.

It is a mobile web platform (390px viewport, works on any phone browser) covering three sports — **Cricket**, **Football**, and **Basketball** — with four distinct user roles, a social feed, tournament management, training scheduling, match RSVP, live standings, and AI-generated match summaries and player insights powered by Groq.

---

## Live Demo

| Resource | Link |
|---|---|
| GitHub Repository | [github.com/dushyanththeman/gully-stars](https://github.com/dushyanththeman) |
| Old Screen Recording | [Demo Video](https://drive.google.com/drive/folders/1S1pxn-RhNnRq2K1mP9hvNsPBgvD6a0x4) |
| Local Setup | See [Local Setup](#local-setup) below — runs in under 5 minutes |

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | Single repo for frontend + API routes. No separate server needed for MVP. File-system routing maps cleanly to the feature structure. |
| **Language** | TypeScript | Catches field name mismatches between API and UI at compile time — critical with a complex Prisma schema. |
| **Styling** | Tailwind CSS | Utility-first keeps 390px mobile constraints manageable without custom media queries everywhere. |
| **Database** | PostgreSQL via Supabase | Managed Postgres with real-time subscriptions, free tier, and a great dashboard for inspecting seed data. |
| **ORM** | Prisma | Type-safe queries that mirror the schema. Compound unique constraints and upsert patterns make RSVP and standings logic clean. |
| **Auth** | NextAuth.js (credentials) | Mock auth with bcrypt hashing. No OAuth dependency — runs fully locally with zero external accounts needed beyond env vars. |
| **AI** | Groq API (llama-3.3-70b-versatile) | Sub-second inference for match summaries and player insights. Groq's speed makes streaming AI content feel native rather than like a loading spinner. |
| **Animations** | Framer Motion | Page transitions, stat count-up animations, bracket reveals, and RSVP button feedback. |
| **State** | Zustand | Lightweight global state for auth and feed. No Redux overhead for an MVP. |
| **Media** | Cloudinary | Image and video upload for social feed posts. Free tier sufficient for demo volume. |
| **Icons** | Lucide React | Consistent icon set, tree-shakeable, TypeScript-friendly. |
| **Charts** | Recharts | Player stat visualisations on profile pages. |

---

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                 Browser (390px)                     │
│                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │  App Pages  │  │  Auth Pages │  │ Public Pages│ │
│  │  (app/)     │  │  (auth/)    │  │ /league/[id]│ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         │                │                │         │
│  ┌──────▼────────────────▼────────────────▼──────┐  │
│  │              Next.js App Router               │  │
│  │        Middleware (NextAuth JWT guard)        │  │
│  └──────────────────────┬────────────────────────┘  │
└─────────────────────────┼───────────────────────────┘
                          │ API Routes /api/v1/*
          ┌───────────────▼────────────────────┐
          │           Service Layer            │
          │                                    │
          │  TeamService  │  TournamentService  │
          │  FeedService  │  StatsService       │
          │  NotificationService               │
          │  GroqService (AI)                  │
          └───────────────┬────────────────────┘
                          │
          ┌───────────────▼────────────────────┐
          │           Data Layer               │
          │                                    │
          │  Prisma ORM                        │
          │     └── PostgreSQL (Supabase)      │
          │                                    │
          │  Cloudinary (media upload)         │
          │  Groq API (llama-3.3-70b)          │
          └────────────────────────────────────┘
```

### Request Flow

```
User Action
    │
    ▼
Next.js Page (client component)
    │
    ├── safeFetch() utility (handles empty/error responses gracefully)
    │
    ▼
API Route (/api/*)
    │
    ├── getServerSession() → auth check
    ├── Role guard (CAPTAIN / ORGANISER checks)
    ├── Prisma query (camelCase fields matching schema)
    ├── Optional: Groq AI call (try/catch with fallback)
    │
    ▼
NextResponse.json({ data }) or ({ error })
    │
    ▼
Page updates state → UI re-renders
```

---

## Features

### ✅ Team Management

- **Create a team** — captains and organisers can create teams for Cricket, Football, or Basketball with a name, city, description, and visibility setting
- **Public teams** — any player can join instantly and is auto-approved
- **Invite-only teams** — join requests go to PENDING status; the captain must approve or reject from the roster tab
- **Join request notifications** — captain receives an in-app notification when someone requests to join
- **Approval/rejection notifications** — player receives notification of the captain's decision
- **Roster view** — approved members listed with their top stat; pending requests shown separately for captains
- **Captain badge** — captain is visually distinguished in the roster
- **Team discovery** — browse all teams with sport filters and search; follow without joining

### ✅ Social Feed

- **Post from teams** — captains can post photos and short videos with captions from any team they captain
- **Media upload** — images and videos uploaded via Cloudinary, shown full-width in feed
- **Four reactions** — 🔥 Fire, ❤️ Heart, 👏 Clap, 🐐 GOAT — one per user per post, toggleable
- **Feed scoping** — home feed shows posts from teams the user is a member of or follows
- **Discovery mode** — new users with no follows see all posts so the feed is never empty on first load
- **Real-time reaction counts** — optimistic UI updates before API confirms
- **Create post FAB** — floating action button for captains on the feed and team pages
- **Team feed tab** — each team profile has a Feed tab showing only that team's posts

### ✅ Training Sessions

- **Create sessions** — captains create training sessions with title, date, time, location, and optional notes
- **Three-state RSVP** — Going / Maybe / Can't make it, displayed with colour coding (green / orange / red)
- **Live attendance count** — "8 Going · 3 Maybe · 2 Out" shown on session and team pages
- **Player response list** — session detail shows all team members sorted by response status
- **Optimistic RSVP updates** — UI updates immediately on tap, API confirms in background
- **Training tab on team page** — all upcoming sessions listed; captains see "+ Add Session" button

### ✅ Match RSVP & Results

- **Availability confirmation** — players confirm Going / Maybe / Can't Make It for each match
- **Availability summary** — avatars grouped by response shown on match detail
- **Score submission** — captains submit final score via a bottom sheet form
- **Auto standings update** — when score is submitted, Standing records for both teams update automatically (Win = 3pts, Draw = 1pt, Loss = 0pts, goal difference tracked)
- **Match notifications** — all team members notified when a result is posted
- **AI match summary** — Groq generates a 2-sentence match recap after score submission, revealed with a typewriter animation
- **Match status pills** — Scheduled (gray) / Live (green pulse) / Completed (white)

### ✅ Tournaments

- **Create tournaments** — organisers create tournaments with name, sport, format (Round Robin or Knockout), city, start/end dates, and description
- **Team applications** — captains apply their teams; organiser approves or rejects from the tournament page
- **Fixtures tab** — all matches listed chronologically; organisers can add fixtures from approved teams
- **Standings tab** (Round Robin) — live table showing Pos / Team / P / W / D / L / GD / Pts, sorted by points; first place highlighted in accent green
- **Bracket tab** (Knockout) — visual tree layout with Framer Motion reveal animation per round
- **Public league page** — shareable `/league/[id]` URL works without login; shows standings, fixtures, and recent results with a "Login to follow" CTA
- **Status tracking** — Draft / Open / In Progress / Completed

### ✅ Player Stats

- **Sport-specific stats tracked per match:**
  - Cricket: Runs, Wickets, Catches, Stumpings
  - Football: Goals, Assists, Yellow Cards, Red Cards, Clean Sheets
  - Basketball: Points, Rebounds, Assists, Steals, Blocks
- **Stats submission** — captains submit per-player stats alongside score submission
- **Aggregated totals** — profile page shows career totals aggregated across all matches
- **Sport tabs** — if a player has stats in multiple sports, tabs switch between them
- **Animated stat numbers** — all numbers count up from 0 on first render using a custom `useCountUp` hook
- **Stat bars** — visual comparison bars alongside raw numbers
- **Groq form insight** — AI-generated one-sentence coaching insight based on recent stats (e.g. "Arjun's been clinical — 7 wickets in his last 4 outings")

### ✅ Follow System

- **Follow teams** — follow button on every team card in the list and on team profile headers
- **Follow tournaments** — follow tournament pages for notifications
- **Feed scoping** — following a team adds their posts to your home feed
- **Optimistic toggle** — follow/unfollow updates instantly without waiting for API

### ✅ Notifications

- **In-app notification centre** — grouped by Today / Earlier
- **Notification types:** Match results, training reminders, join request received (captain), join request approved/rejected (player), new posts from followed teams
- **Unread count badge** on BottomNav bell icon
- **Mark all read** — single tap clears all unread state
- **Tap to navigate** — each notification links to the relevant page

### ✅ Onboarding

- **Role selection screen** — animated 4-card grid: Player / Captain / Organiser / Fan
- **"WHAT'S YOUR GAME?"** headline in Bebas Neue
- **Name + email + password form** slides in after role selection
- **Quick-fill test accounts** on login page for easy demo navigation

---

## User Roles

| Role | What They Can Do |
|---|---|
| **Player** | Join teams (public instantly, invite-only via request), confirm training and match availability, track personal stats, react to posts, follow teams |
| **Captain** | Everything a Player can do, plus: create teams, schedule training sessions, submit match scores and player stats, post photos/videos to team feed, approve/reject join requests |
| **Organiser** | Verified role. Create and manage tournaments, set formats, approve team applications, add fixtures, manage brackets |
| **Fan** | Follow teams and tournaments, react to posts in feed. No team membership required |

---

## Key Screens

| Screen | Route | Description |
|---|---|---|
| Onboarding | `/onboarding` | Role selection + account creation |
| Login | `/login` | Credentials login with quick-fill test accounts |
| Home Feed | `/feed` | Posts from followed/joined teams; FAB for captains |
| Team Discovery | `/teams` | Browse all teams with sport filter + follow buttons |
| Create Team | `/teams/create` | Form for captains/organisers |
| Team Profile | `/teams/[id]` | Feed / Roster / Fixtures / Training tabs |
| Training Session | `/teams/[id]/training/[sid]` | RSVP + attendance count + player list |
| Match Detail | `/matches/[id]` | Score card + availability + AI summary |
| Tournament List | `/tournaments` | All tournaments; create button for organisers |
| Create Tournament | `/tournaments/create` | Form for organisers |
| Tournament Detail | `/tournaments/[id]` | Fixtures / Standings / Bracket tabs |
| Player Profile | `/profile/[id]` | Stats grid + AI insight + teams + recent matches |
| Notifications | `/notifications` | Grouped notification list |
| Public League | `/league/[id]` | No-login standings + fixtures page |

---

## AI Integration

Groq's `llama-3.3-70b-versatile` model is used at three functional touchpoints. All calls are server-side only (API routes), with try/catch fallbacks so a Groq failure never crashes the page.

### 1. Match Summary (`/api/ai/match-summary`)

Triggered automatically after a captain submits a score. Generates a 2-sentence energetic match recap in the style of a local sports commentator. Saved to `match.aiSummary` and revealed on the match detail page with a typewriter animation.

**Prompt pattern:**
```
Generate a punchy 2-sentence grassroots sports match recap:
[TeamA] [scoreA] - [scoreB] [TeamB]
Sport: [sport]. Venue: [venue].
Energetic, local commentator tone. No hashtags.
```

### 2. Player Form Insight (`/api/ai/player-insight`)

Fetched on player profile load. Analyses the player's aggregated stats and returns a single coaching-voice sentence specific to their numbers.

**Prompt pattern:**
```
One sentence (max 20 words) form insight for grassroots player [name].
Sport: [sport]. Stats: [JSON stats object].
Supportive coach tone. Be specific to the numbers.
```

### 3. Training Reminder Copy (`/api/ai/training-reminder`)

Called when a training session is created. Generates a punchy one-sentence notification message used as the notification body for team members.

**Prompt pattern:**
```
Punchy training reminder, 1 sentence max 15 words.
Team: [name]. Session: [title]. At: [location].
Motivating, not corporate.
```

---

## Local Setup

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- A Supabase account (free) — for PostgreSQL
- A Groq API key (free at [console.groq.com](https://console.groq.com))
- Optional: Cloudinary account for media uploads

### 1. Clone the repository

```bash
git clone https://github.com/dushyanththeman/gully-stars.git
cd gully-stars
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

```env
# Supabase — go to Settings > Database > Connection string
# Use the DIRECT connection (port 5432), not the pooler (port 6543)
DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"

# Also add DIRECT_URL for Prisma migrations
DIRECT_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"

# NextAuth
NEXTAUTH_SECRET="any-random-string-32-chars-minimum"
NEXTAUTH_URL="http://localhost:3000"

# Groq — free at console.groq.com
GROQ_API_KEY="gsk_..."

# Cloudinary — optional, only needed for photo/video uploads in feed
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

> **Supabase tip:** In your Supabase dashboard go to Settings → Database → Connection string. Select "URI" and copy the string. Make sure it uses port **5432** (direct connection), not 6543 (pooler). Prisma migrations require the direct connection.

### 4. Run database migrations

```bash
npx prisma migrate dev --name init
```

### 5. Seed the database

```bash
npx prisma db seed
```

This creates 4 users (one per role), 3 teams, 2 tournaments, training sessions, matches, posts, player stats, standings, and notifications so the app has something to show immediately.

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

You should land on the login page. Use any of the test accounts below.

---

## Default Accounts

All accounts use the password: **`password123`**

| Email | Password | Role | Notes |
|---|---|---|---|
| `captain@gully.dev` | `password123` | **Captain** | Captain of FC Dharavi (Football), Mumbai Monsoons CC (Cricket), Hoops Colaba (Basketball) |
| `player@gully.dev` | `password123` | **Player** | Arjun Sharma — approved member of all 3 teams, has stats across all sports |
| `organiser@gully.dev` | `password123` | **Organiser** | Priya Nair — created Dharavi Premier League (in progress) and Mumbai T10 Cup (open) |
| `fan@gully.dev` | `password123` | **Fan** | Dev Anand — no team access, can follow and react |

> **Quick tip:** The login page has one-tap quick-fill buttons for all four accounts so you can switch roles quickly during the demo.

---

## API Reference

All routes are under `/api/`. All protected routes require a valid NextAuth session cookie. All responses follow the shape `{ data }` on success or `{ error }` on failure.

### Auth

| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create account |
| `POST` | `/api/auth/[...nextauth]` | Public | NextAuth handler |

### Teams

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/teams` | Any | List teams (filter by sport, captainId, search) |
| `POST` | `/api/teams` | Captain, Organiser | Create a team |
| `GET` | `/api/teams/[id]` | Any | Team detail with members, posts, matches |
| `POST` | `/api/teams/[id]/join` | Player | Join request (auto-approved if PUBLIC, PENDING if INVITE_ONLY) |
| `PUT` | `/api/teams/[id]/members/[uid]` | Captain | Approve or reject join request |

### Posts & Feed

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/posts` | Any | Feed posts (scoped to followed/joined teams; discovery mode if no follows) |
| `POST` | `/api/posts` | Captain | Create a post with caption and optional media |
| `POST` | `/api/posts/[id]/react` | Any | Toggle emoji reaction (one per user per post) |

### Training

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/training` | Any | List sessions for a team (`?teamId=`) |
| `POST` | `/api/training` | Captain | Create a training session |
| `GET` | `/api/training/[id]` | Any | Session detail with RSVP counts |
| `PUT` | `/api/training/[id]/rsvp` | Any | Upsert RSVP (GOING / MAYBE / NOT_GOING) |

### Matches

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/matches` | Any | List matches (filter by teamId, tournamentId, status) |
| `POST` | `/api/matches` | Captain, Organiser | Create a match |
| `GET` | `/api/matches/[id]` | Any | Match detail with teams and availability |
| `POST` | `/api/matches/[id]/availability` | Any | Set match availability |
| `POST` | `/api/matches/[id]/score` | Captain | Submit score → updates standings + triggers AI summary |

### Tournaments

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/tournaments` | Any | List tournaments |
| `POST` | `/api/tournaments` | Organiser | Create tournament |
| `GET` | `/api/tournaments/[id]` | Any | Tournament detail with teams, standings, matches |
| `POST` | `/api/tournaments/[id]/apply` | Captain | Apply a team to the tournament |
| `PUT` | `/api/tournaments/[id]/teams/[tid]` | Organiser | Approve or reject a team application |

### Stats

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/stats` | Any | Player stats (filter by userId, sport) |
| `POST` | `/api/stats` | Captain | Submit per-player stats for a match |

### Follows & Notifications

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/follows` | Any | Get follows for current user |
| `POST` | `/api/follows` | Any | Toggle follow on a TEAM or TOURNAMENT |
| `GET` | `/api/notifications` | Any | Get notifications for current user |
| `PUT` | `/api/notifications` | Any | Mark all notifications as read |

### Profile

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/api/profile/[id]` | Any | User profile with teams and aggregated stats |

### AI

| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/api/ai/match-summary` | Captain | Generate match recap via Groq |
| `POST` | `/api/ai/player-insight` | Any | Generate form insight via Groq |
| `POST` | `/api/ai/training-reminder` | Captain | Generate reminder copy via Groq |

---

## Database Schema

### Core Models

```
User
  id, name, email, passwordHash, avatarUrl, role, bio, createdAt

Team
  id, name, sport, description, logoUrl, visibility, captainId → User, city, createdAt

TeamMembership
  id, teamId → Team, userId → User, status (PENDING|APPROVED|REJECTED), joinedAt

TrainingSession
  id, teamId, createdBy → User, title, date, time, location, notes, createdAt

TrainingRSVP
  id, sessionId → TrainingSession, userId → User, response (GOING|NOT_GOING|MAYBE)
  @@unique([sessionId, userId])

Match
  id, teamAId, teamBId, tournamentId?, date, venue, sport, status, scoreA, scoreB, aiSummary, createdAt

MatchAvailability
  id, matchId → Match, userId → User, available (GOING|NOT_GOING|MAYBE)
  @@unique([matchId, userId])

Post
  id, teamId → Team, authorId → User, caption, mediaUrls String[], mediaType, createdAt

Reaction
  id, postId → Post, userId → User, emoji (FIRE|HEART|CLAP|GOAT)
  @@unique([postId, userId])

Tournament
  id, name, sport, format (ROUND_ROBIN|KNOCKOUT), organiserId → User,
  status (DRAFT|OPEN|IN_PROGRESS|COMPLETED), city, startDate, endDate, createdAt

TournamentTeam
  id, tournamentId → Tournament, teamId → Team, status (APPLIED|APPROVED|REJECTED), appliedAt

Standing
  id, tournamentId, teamId, played, won, lost, drawn, points, goalDifference
  @@unique([tournamentId, teamId])

PlayerStat
  id, userId, teamId, sport, matchId?
  cricketRuns, cricketWickets, cricketCatches, cricketStumpings
  footballGoals, footballAssists, footballYellowCards, footballRedCards, footballCleanSheets
  basketballPoints, basketballRebounds, basketballAssists, basketballSteals, basketballBlocks

Follow
  id, followerId → User, entityType (TEAM|TOURNAMENT), entityId

Notification
  id, userId → User, type, title, body, read, createdAt, link
```

---

## Design System

### Color Tokens

```css
--bg:             #0A0A0A   /* page background */
--surface:        #141414   /* cards */
--surface-2:      #1E1E1E   /* elevated surfaces, inputs */
--accent-green:   #AAFF00   /* primary action, Cricket sport color */
--accent-orange:  #FF6B00   /* secondary, Football sport color */
--accent-purple:  #8B5CF6   /* Basketball sport color */
--text-primary:   #FFFFFF
--text-secondary: #888888
--border:         #2A2A2A
--radius:         12px
--radius-lg:      20px
```

### Typography

- **Bebas Neue** — all headings, stat numbers, sport labels, and screen titles. Tall and athletic.
- **DM Sans** — all body text, inputs, buttons, and descriptions.

### Sport Color Mapping

| Sport | Color | Usage |
|---|---|---|
| Cricket | `#AAFF00` (electric green) | Badges, accents, stat highlights |
| Football | `#FF6B00` (orange) | Badges, accents, stat highlights |
| Basketball | `#8B5CF6` (purple) | Badges, accents, stat highlights |

### Component Principles

- **Minimum touch target:** 44px height on all interactive elements
- **Viewport:** Designed and tested at exactly 390px width
- **Skeleton loaders:** Every async section has an animated skeleton — no blank screens
- **Empty states:** Every list has a purposeful empty state with a CTA
- **Optimistic UI:** RSVP, reactions, and follows update instantly before API confirms
- **Framer Motion:** Page transitions (slide up), stat count-ups, bracket reveals, card tap animations

---

## Tradeoffs & Decisions

**Monorepo over separate frontend/backend**
Using Next.js API routes keeps everything in one repo, one deployment, and one set of types. For an MVP that needs to run locally in under 5 minutes, this is the right call. The tradeoff is that API routes can't be scaled independently from the frontend — acceptable at this stage.

**Supabase over local PostgreSQL**
Supabase gives managed Postgres, real-time subscriptions, and a dashboard to inspect seed data, all on a free tier. The connection pooler (port 6543) vs direct connection (port 5432) distinction trips people up with Prisma migrations — documented in setup.

**Separate relation queries over nested Prisma includes**
Several API routes (profile, team detail) fetch related data in separate queries rather than deeply nested includes. This is slightly less efficient but dramatically easier to debug — when a Prisma include references a relation name that doesn't match the schema, it returns a 500 with no useful message. Separating queries isolates failures.

**Groq over OpenAI**
Groq's inference speed on llama-3.3-70b is fast enough to feel synchronous. The match summary appears while the user is still reading the score card. OpenAI at similar token counts would require a visible loading state.

**Mock auth over real OAuth**
The brief explicitly allowed it. Bcrypt hashing means the pattern is production-equivalent — swapping in OAuth providers is a config change, not a rewrite.

**No real-time WebSockets for MVP**
Training RSVP counts and feed reactions use optimistic UI + API polling rather than Supabase Realtime subscriptions. Realtime adds connection management complexity that isn't worth it at MVP scale. The optimistic updates make it feel live.

---

## What I'd Build Next

1. **Web Push Notifications** — browser push for training reminders and match results so players don't have to open the app
2. **Live Match Commentary** — streaming Groq output as a captain narrates a match ball-by-ball, shown to followers in real time
3. **Video Highlights Clips** — automatic 15-second clip extraction from uploaded match videos using ffmpeg, shown in the social feed
4. **Behavioural Analytics Dashboard** — for organisers: engagement patterns, attendance trends, which teams are most active, player retention metrics — the kind of data Flavar would want to study
5. **Captain Assignability** — transfer captain role to another team member from the roster tab
6. **Public Profiles** — shareable player profile URLs that work without login, showing career stats and recent matches

---

## How I Used AI

Groq's `llama-3.3-70b-versatile` is integrated at three server-side touchpoints: match summary generation after score submission, player form insights on profile pages, and training reminder copy for notifications. The AI layer is event-driven — it fires after a user action, never blocks the UI, and always has a hardcoded fallback string so a Groq API failure degrades gracefully rather than breaking a feature.

For the build itself, I used Claude and Cursor as primary development tools — for architecture decisions, generating API route scaffolding, debugging Prisma query errors, and iterating on component structure. AI was used as engineering leverage, not a shortcut: every generated piece was read, understood, and adapted to fit the actual schema and product requirements before being committed.

---

## Project Structure

```
gully-stars/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── onboarding/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx              ← BottomNav wrapper
│   │   ├── feed/page.tsx
│   │   ├── teams/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── training/[sid]/page.tsx
│   │   ├── matches/[id]/page.tsx
│   │   ├── tournaments/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── profile/[id]/page.tsx
│   │   └── notifications/page.tsx
│   ├── league/[id]/page.tsx        ← public, no auth
│   └── api/                        ← all API routes
├── components/
│   ├── ui/                         ← Button, Card, Badge, Avatar, BottomSheet, Skeleton, EmptyState
│   ├── feed/                       ← PostCard, ReactionBar, CreatePost
│   ├── team/                       ← TeamHeader, RosterCard, JoinButton
│   ├── match/                      ← ScoreCard, AvailabilityPicker
│   ├── tournament/                 ← StandingsTable, FixtureCard, BracketView
│   ├── training/                   ← SessionCard, RSVPButton, AttendanceCount
│   ├── stats/                      ← StatGrid, StatBar, SportIcon
│   └── layout/                     ← BottomNav, PageHeader, SportTag
├── lib/
│   ├── auth.ts                     ← NextAuth config
│   ├── groq.ts                     ← Groq client + AI helpers
│   ├── prisma.ts                   ← Prisma singleton
│   └── utils.ts                    ← safeFetch, date formatters, helpers
├── hooks/
│   ├── useCountUp.ts               ← animated stat numbers
│   └── useNotifications.ts
├── store/index.ts                  ← Zustand slices
├── types/
│   ├── index.ts
│   └── next-auth.d.ts              ← session type extensions
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── .env.example
└── middleware.ts                   ← NextAuth route protection
```

---
