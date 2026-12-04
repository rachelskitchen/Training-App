# Training App — Developer Onboarding

Welcome aboard. This gets you running the app locally and able to ship changes
to production. The whole app lives in `training-app/` inside this repo.

## 1. Clone the repo

```powershell
git clone https://github.com/rachelskitchen/Training-App.git
cd Training-App/training-app
```

## 2. Install Node.js

v20 or newer, from [nodejs.org](https://nodejs.org).

## 3. Install dependencies

```powershell
npm install
```

## 4. Get your local environment file

Kent needs to add you to the Vercel project first (he'll do that from the
Vercel dashboard). Once you're added as a member:

```powershell
npm i -g vercel
vercel login
vercel link
# pick the "training-app" project when prompted
vercel env pull .env.local
```

That pulls the database connection strings, session secret, and blob storage
token straight from Vercel — nobody has to copy-paste secrets over chat or
email, and `.env.local` is already gitignored.

## 5. Run it

```powershell
npm run dev
```

Open http://localhost:3000. **Local dev and the live site share the same
Neon Postgres database** — anything you create locally (an employee, a
training module, a daily exercise) shows up live immediately. Good for fast
iteration, but be careful what you create/delete while testing; prefer
disposable test accounts/data you clean up after.

Optional: `npm run db:seed` adds a couple of sample employees and a sample
training module if you want throwaway data to test with.

## 6. Deploying

Once your change is committed and pushed:

```powershell
npx vercel --prod
```

from inside `training-app/`. You'll have deploy access once you're added to
the Vercel project in step 4.

## 7. Git workflow

Push straight to `master`, same as it's been so far — no PR/review step for
now. Just loop Kent in on what you're working on so you don't both touch the
same files at the same time.

## 8. Setting up Claude Code

Your Claude Pro subscription covers usage, but Claude Code itself (the app)
is a separate install — grab it at [claude.com/claude-code](https://claude.com/claude-code)
and sign in with the same account. Then open the `Training-App` folder (this
repo's root) as your working directory. Claude Code automatically reads
`CLAUDE.md` there, which has the working conventions, the project's current
decisions, and what's been built so far — worth a skim before you start.

## Where to look for context

- `CLAUDE.md` — working conventions + current project state (read this first)
- `project-plan/interview-notes.md` — the original project interview
- `project-plan/project-design.md` — the full design doc
- `project-plan/IMPROVEMENTS.md` — known trade-offs and V2+ ideas
- `training-app/README.md` — the app's own docs (how head office adds content, etc.)
