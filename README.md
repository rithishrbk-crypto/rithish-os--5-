# Rithish OS

Your personal business operating system — leads, clients, portfolio, finance, daily planner, analytics, notes, and goals, backed by real Supabase auth and a real database. No dummy data, no localStorage — everything you enter is yours and survives a refresh.

## 1. Set up the database (one time)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste in the entire contents of `supabase/schema.sql` and run it.
   This creates every table (leads, clients, portfolio_items, tasks, notes, goals, daily_logs, profiles), locks each one down with Row Level Security so only you can see your own data, and auto-creates a profile row whenever someone signs up.

## 2. Run it locally

```bash
npm install
npm run dev
```

Your `.env` is already filled in with your project's URL and publishable key, so it should just work. Open the local URL Vite prints (usually `http://localhost:5173`).

## 3. Create your account

The first time you open the app you'll see a sign-up screen, not a demo. Create an account with your real email — Supabase will email you a confirmation link (check spam if it's slow). Confirm it, then sign in. From that point every table starts **empty**, ready for your real leads and clients.

## What's real right now

- **Auth** — proper email/password signup + login via Supabase, session persists across refresh
- **Lead CRM** — add real leads, move them through all 7 pipeline stages, delete them
- **Client CRM** — add clients with price/advance, auto-computed balance, live/github links
- **Portfolio** — add shipped projects with links
- **Finance** — computed live from your client records (revenue, received, pending)
- **Daily Planner** — the core loop: plan tonight for tomorrow, it's waiting for you next morning; unfinished tasks from earlier days show up as "carry forward"; mark the day complete once every task is done, which grows your streak
- **Analytics** — reply rate, conversion rate, stage breakdown, computed from your leads
- **Quick Notes** — add/delete instantly
- **Goals** — editable monthly target, progress bar, confetti + "start next month" flow at 100%, history of past months
- **Settings** — name, currency, stored per-user

## Features worth adding next

Roughly in the order I'd build them, given your daily-driver use case:

1. **Drag-and-drop on Lead CRM** — right now stage changes are buttons; real drag-and-drop (via `@dnd-kit/core`) will feel much faster once you're triaging leads daily.
2. **Recharts on Analytics & Finance** — actual line/bar charts for revenue-over-time and lead-stage funnels instead of plain numbers.
3. **Reminders for follow-ups** — a browser notification or daily digest email (via a Supabase Edge Function + cron) so a lead never goes cold.
4. **Client → Lead linking** — when a lead becomes a client, auto-create the client record from the lead instead of retyping everything.
5. **Search and filters** — across leads and clients, since a list you use daily gets long fast.
6. **Weekly/monthly review screen** — auto-summarize the week (deals closed, revenue added, streak) as a Sunday-night ritual.
7. **Invoice link tracking + payment status per client** — a small checklist (advance received / final paid / invoice sent) rather than one lump status field.
8. **Mobile-friendly layout** — the sidebar is desktop-first right now; a bottom-tab layout for phone would matter if you check this on the go.
9. **Export/backup** — a "download my data as CSV" button, since it's easy to forget databases need backups too.
10. **Voice/quick-capture widget** — since Quick Notes is meant for the moment an idea hits, a keyboard shortcut or PWA share-target would remove friction.

Tell me which of these matters most for how you actually work, and I'll build it next.
