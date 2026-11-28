# Employee Training App – V1 Implementation Plan

## Context

This replaces Kiwi, the training system currently used across the restaurants. New
hires need to watch training videos and pass a test before they're considered
trained, and head office needs to see who's done it and who's passed. The content
itself (videos, slides, quiz questions) already exists in Kiwi and will be exported
by hand — V1 ships with that content as-is. The thing that matters most for V1,
by explicit instruction, is **not** improving the content's depth — it's making it
easy for the head-office team to add new training modules themselves, since that's
what keeps this useful after launch.

**One thing worth naming up front**: this isn't a Claude Code slash-command workflow
like the rest of this toolkit's examples — employees and managers will never open
Claude Code. What's being built is a real, standalone phone-friendly web app that
people log into directly. Claude Code is just the tool used to build and maintain
it. So V1 skips the toolkit's usual `/workflow-name` command and `/setup` pieces —
there's no slash command here to run, and no MCP connector to validate — and instead
produces an actual working app in its own folder.

## Use Case Summary

- **Goal**: replace Kiwi for new-hire training — videos + a 100%-to-pass test, with
  results visible to managers and head office, in English and Spanish.
- **Constraints**: 2 restaurants, ~40 employees to start; employees use their own
  phones, so the design has to be mobile-first; content comes from a manual Kiwi
  export (format TBD); head office is non-technical, so adding new content can't
  require touching code.
- **Decided along the way**:
  - Videos are added by pasting a link (an unlisted YouTube link, say), not
    uploaded into the app — keeps V1 simple, no video storage to build.
  - Build and test the whole thing on this computer first; going live on phones at
    both restaurants is the very next step right after, not a separate future task.

## Data Sources

From `project-plan/data-source-setup.md` — both are manual for V1, nothing blocking:
- **Kiwi export** (videos, slides, quiz questions) — manually exported and entered
  through the app's own content-adding screens.
- **Employee accounts** — manually added by head office/managers, no roster to sync.

## Architecture

A single web application, in its own folder (`training-app/`) separate from the
toolkit's `.claude/` and `project-plan/` files:

- **Stack**: Next.js (React + TypeScript) for the app itself, Tailwind CSS for a
  mobile-first layout, SQLite (via Prisma) as the database. All three run entirely
  on this computer with one command — nothing to sign up for yet — and this exact
  stack moves to real hosting later without a rewrite.
- **Accounts & sign-in**: email + PIN, two kinds of accounts — **Employee** and
  **Admin** (managers/head office). PINs are stored hashed, never in plain text.
- **Data model**:
  - `Restaurant` — the 2 locations
  - `Employee` — name, email, PIN, restaurant, role
  - `TrainingModule` — a title, plus one version per language (EN and ES each
    authored separately — not auto-translated, since accuracy matters for training)
  - Each language version has: a video link, and a quiz (multiple-choice questions
    with one correct answer each)
  - `Attempt` — one row per quiz attempt: employee, module, score, pass/fail,
    timestamp — so retakes are all logged, not just the latest
- **Employee-facing pages**: sign in → list of assigned trainings → watch the video →
  take the quiz → must score 100% to pass, can retake immediately if not. A language
  switch (EN/ES) affects both video and quiz text.
- **Admin-facing pages** (manager/head office login):
  - **Add/manage employees** — the manual account-creation screen
  - **Add a training module** — title, EN video link + quiz questions, ES video
    link + quiz questions. This is the "easy to add new content" piece — no code,
    no file formats, just a form.
  - **Results** — a table: every employee × every module, with completed/not and
    pass/fail, filterable by restaurant.

## V1 Scope

In:
- Everything above, running locally, mobile-first layout
- One sample training module with placeholder content, so the whole flow can be
  tested before the real Kiwi export is ready
- Going live on phones at both restaurants, as the step immediately following local
  testing (see Implementation Steps)

Explicitly out (captured in `project-plan/IMPROVEMENTS.md` for later):
- Rewriting/deepening the training content itself
- Ongoing/new training rollout beyond the initial set
- The ops-support knowledge base and the clock-in skill-sharpener exercise
- Any technical link to Toast
- Password-reset/forgot-PIN flow, audit log of admin changes, multi-admin roles

## Implementation Steps

1. Scaffold the `training-app/` Next.js project (TypeScript, Tailwind, Prisma +
   SQLite), add it to `.gitignore` where appropriate (`node_modules/`, `.env`,
   the SQLite file itself), commit the empty scaffold.
2. Define the Prisma schema (Restaurant, Employee, TrainingModule + language
   versions, Quiz questions, Attempt) and run the initial migration.
3. Build auth: PIN hashing, login pages for Employee and Admin, session handling.
4. Build the employee flow: training list → video + quiz page → scoring →
   retake-until-100 logic.
5. Build the admin flow: add employee, add training module (EN + ES), results
   table.
6. Seed one sample training module (placeholder video link + a few quiz
   questions, both languages) and one sample employee per restaurant, so the
   flow is testable end-to-end immediately.
7. Test locally end-to-end at phone width: sign in as the sample employee, watch
   the video, fail the quiz once on purpose, retake and pass; sign in as admin,
   confirm the result shows correctly; add a second module and a new employee
   through the admin screens to confirm the content-adding facility works without
   touching any code.
8. Walk through getting it online and reachable on phones at both restaurants —
   picking a hosting option together and moving the database over.
9. Write `README.md` for the app itself (how to run it, how to add content, how
   employees sign in) and extend this project's `CLAUDE.md`/`IMPROVEMENTS.md`.

## V2+ Roadmap (→ `project-plan/IMPROVEMENTS.md`)

- Deepen the training scenarios once V1 is proven
- Add the remaining three pieces: ongoing training, ops Q&A, clock-in exercise
- Forgot-PIN flow, multiple admin roles, change history on results

## Verification

- Run the app locally (`npm run dev` inside `training-app/`) and open it in the
  Browser pane at mobile width throughout, not just desktop
- Walk the golden path once as an employee (pass on the second attempt) and once
  as an admin (add a module, add an employee, check the results table reflects
  both)
- Confirm the language switch changes both video and quiz text
- Confirm a wrong PIN or email is rejected cleanly
