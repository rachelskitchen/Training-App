# Employee Training App

Replaces Kiwi for new-hire training: employees watch a video and pass a quiz
(100% required, unlimited retakes) in English or Spanish, on their own phone.
Head office adds and manages the content and employee accounts, and sees who's
completed and passed each training module.

## Running it locally

You need [Node.js](https://nodejs.org) installed (v20 or newer).

```powershell
cd training-app
npm install
npm run dev
```

Then open http://localhost:3000 in a browser. On first run, seed some sample
data (a couple of employees and one training module) so there's something to
test with:

```powershell
npm run db:seed
```

Sample logins after seeding:
- **Admin**: `admin@example.com` / PIN `123456`
- **Employee**: `sam@example.com` / PIN `1234`

## How head office adds new training content

No code needed. Sign in with an admin account, go to **Training content**, and
fill in the form: a title, a video link for English, a video link for Spanish,
and the quiz questions (with the correct answer marked) for each language.

Videos aren't uploaded into the app — paste a link to a video hosted elsewhere
(an **unlisted YouTube link** works well: free, and only people with the exact
link can see it). YouTube and Vimeo links are both recognized automatically.

## How employees use it

They go to the app's web address on their phone, sign in with the email and
PIN head office gave them, and see their list of trainings. Opening one shows
the video and then the quiz. A score under 100% can be retaken immediately.

## Adding an employee

From an admin account, go to **Employees** and fill in their name, email, PIN,
restaurant, and whether they're a regular employee or an admin (manager/head
office).

## Seeing results

The **Results** page (admin only) shows every employee against every training
module, with a Passed / Retake needed / Not started status for each.

## What's under the hood

- **Next.js** (React) for the app itself
- **SQLite**, via Prisma, for the database — the file lives at
  `prisma/dev.db` and isn't committed to git
- **Tailwind CSS** for the mobile-first layout
- Sessions and PINs are handled with `iron-session` and `bcryptjs` — PINs are
  never stored in plain text

## Going live on phones

Running locally (above) is for testing. See `project-plan/project-design.md`
for the plan, and ask in Claude Code when you're ready to pick a hosting
option and move this online for the two restaurants — that's meant to happen
right after local testing, not as a someday task.

## What's deliberately not in V1

See `project-plan/IMPROVEMENTS.md` for the full list — notably, today's
training content ships as-is (deepening it is a planned V2, not an oversight),
and the ops-support knowledge base and clock-in exercise aren't built yet.
