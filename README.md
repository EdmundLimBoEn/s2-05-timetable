# S3-03 Timetable

Live school timetable for S3-03, SST Singapore — Term 1 2027.

**Production:** https://timetable.edmundlim.systems  
**Testing:** https://testing.timetable.edmundlim.systems  
**Admin:** https://timetable.edmundlim.systems/admin

---

## Features

- **Live timetable** — odd/even week toggle with auto-detection from term calendar
- **Now bar** — highlights the current class and counts down to the next one
- **Exam countdown** — amber bar appears within 7 days of each exam
- **Schedule overrides** — admin marks specific dates as holidays or one-off custom days
- **Announcements** — admin posts class-wide notices; new ones pop up as toasts within 30 s
- **Personal journal** — free-form notes saved on-device, side-by-side with announcements
- **Subject notes** — per-cell sticky notes, also on-device
- **PWA** — installable, works offline with cached data
- **Demo mode** — preview any day/week combination from settings

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Vanilla HTML + CSS + JS — no build step |
| API | Node.js + Express (`server.js`) |
| Storage | Local JSON file (`data/timetable-data.json`), atomic write via tmp + rename |
| Auth | JWT (HS256) in an HTTP-only cookie, bcrypt password hashing |
| Hosting | Hack Club Nest (free Linux LXC container), managed by PM2 |

---

## Local development

Static site only (API calls won't work without env vars):

```bash
open index.html
```

With the API (requires a `.env` file — see `.env.example`):

```bash
npm install
npm start
```

Required environment variables (copy `.env.example` → `.env`):

| Variable | Description |
|----------|-------------|
| `PORT` | `3000` for local dev (production uses `80`) |
| `ADMINS_JSON` | `[{"username":"...","passwordHash":"..."}]` |
| `JWT_SECRET` | 32-byte random hex |

To generate a password hash:

```bash
node scripts/hash-password.js <password>
```

---

## Branching & deployment

| Branch | Deploys to | How |
|--------|-----------|-----|
| `dev` | `testing.timetable.edmundlim.systems` | GitHub Actions → webhook → PM2 restart |
| `main` | `timetable.edmundlim.systems` | GitHub Actions → webhook → PM2 restart |

**Workflow:** all new work goes on `dev` → open PR to `main` when ready → merge to ship.

---

## S3-03 Term 1 rollover

The [Term 1 payload](schedules/2027-s3-03-term1.json) is the API seed. Its 30 slots cover 07:40–17:40. Both Tuesdays end at 17:00. The timetable follows the [MOE secondary calendar](https://www.moe.gov.sg/news/press-releases/20260714-school-terms-and-holidays-for-2027) and resets to odd each term. SST’s status as a written SEC exam venue is unverified, so the standard 19 November end date applies here.

The custom days on 4 and 5 January have no lesson timings. An all-empty custom day shows its programme label without a countdown. On 7 January the override copies Even Thursday. Tap a lesson to read its full teacher and venue details.

**Production requires Edmund’s approval before merging.** Merging to main triggers the webhook, which syncs the code, preserves the live data directory and restarts both PM2 processes. On the server, verify the new files are present. If a manual restart is needed, run the following from the updated checkout.

```bash
source ~/.nvm/nvm.sh
cd ~/timetable
pm2 restart timetable
pm2 restart timetable-mcp
```

With `TIMETABLE_API_TOKEN` exported securely, run the dry run, check its result, then apply and verify.

```bash
cd ~/timetable
export TIMETABLE_API_URL=https://timetable.edmundlim.systems
node scripts/push-term1.js
node scripts/push-term1.js --apply
node scripts/push-term1.js
```

The script reads `/api/admin-data`, replaces both weeks, enables the full grid and adds missing subjects, overrides and notices through `/api/save`. It preserves events and unrelated entries. A conflicting subject key, date or notice ID stops the import. Avoid concurrent admin edits during the import. Refresh the site for the new offline cache and check the week toggles and Tuesday hours.

---

## Admin panel

The admin panel (`/admin`) lets authorised users:

- Edit the odd/even week timetable
- Toggle school day display between 3 PM and 5:40 PM
- Manage upcoming exam dates
- Post and delete class announcements
- Add schedule overrides (holidays, custom days)

Changes are live on the public site within 30 seconds, or immediately when the tab is focused.

---

## AI agent access (MCP)

Any Claude client can be given full admin access via the hosted MCP server — no local install required.

**Claude Desktop** — `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "timetable": {
      "url": "https://mcp.timetable.edmundlim.systems/mcp",
      "headers": {
        "Authorization": "Bearer your-raw-token-here"
      }
    }
  }
}
```

**Claude Code** — `.mcp.json` in the repo root (gitignored):

```json
{
  "mcpServers": {
    "timetable": {
      "url": "https://mcp.timetable.edmundlim.systems/mcp",
      "headers": {
        "Authorization": "Bearer your-raw-token-here"
      }
    }
  }
}
```

Available tools: `get_timetable`, `set_week`, `add_announcement`, `delete_announcement`, `add_exam`, `delete_exam`, `add_override`, `delete_override`, `add_custom_subject`, `delete_custom_subject`, `list_custom_subjects`, `save_timetable`.

Tokens are managed via `API_TOKENS_JSON` in `~/.env` on the server. See [AGENTS.md](./AGENTS.md) for the full setup guide.

---

## Fork this for your class

You can run your own instance of this app for any class with a repeating odd/even week schedule.

### 1. Fork & get a server

1. Fork this repo on GitHub
2. Get a server with Node.js — [Hack Club Nest](https://hackclub.com/nest/) is free for students
3. Clone your fork onto the server and run `npm install`
4. Copy `.env.example` → `.env` and fill in the variables
5. Start with PM2: `pm2 start ecosystem.config.cjs`

### 2. Environment variables

| Variable | How to get it |
|----------|--------------|
| `PORT` | `80` for production (or any open port) |
| `JWT_SECRET` | Run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMINS_JSON` | Run `node scripts/hash-password.js yourpassword`, then format as `[{"username":"you","passwordHash":"<hash>"}]` |

### 3. Configure your timetable

Use the **[AGENT_SETUP.md](./AGENT_SETUP.md)** file — fill in your class details and hand it to Claude (or any AI coding assistant) to update the code and seed data automatically.

Or do it manually:
- Edit the JSON in `schedules/` for timetable blocks, custom subjects, exams, announcements and overrides.
- Edit `lib/week.js` for your calendar.
- Run `node scripts/sync-fallback.js` and `npm test`.

### 4. Custom domain (optional)

Point a CNAME at your server's hostname (or an A record at its IP) in your DNS provider.
