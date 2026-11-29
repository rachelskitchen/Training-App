# Improvements Backlog

## V2+ (from the original design)
- Deepen the training scenarios — today's content ships as-is from Kiwi; richer,
  more realistic scenarios are a deliberate V1 trade-off, not an oversight.
- Build the remaining three pieces: ongoing/new training rollout, the ops-support
  knowledge base, and the clock-in skill-sharpener exercise.
- Forgot-PIN / password-reset flow for employees.
- Multiple admin roles / permission levels (today every admin can do everything).
- An audit trail on admin changes (who added/edited what, and when).
- Connect Google Sheets or another roster system directly, if manual employee
  entry becomes a bottleneck (not expected at ~40 employees).

## Known, accepted trade-offs (not blocking)
- `npm audit` flags high-severity issues in `effect`/`deepmerge-ts`, pulled in by
  Prisma's own CLI config tooling (`@prisma/config`). This is a dev-time
  dependency of the Prisma CLI, not something that ships to end users or runs
  against untrusted input — revisit when Prisma publishes a fix on the 6.x line.
- Resolved: Kiwi's real content turned out to be a mix of videos, PDFs/slide
  decks, and a recipe-card library — the app now supports both video and
  "reading" (text) content per module to match, plus multiple videos per
  module. Recipe PDFs and Kiwi slide decks are transcribed into the admin
  form by hand (copy the text in, paste video links) rather than uploaded as
  files — no PDF/slide viewer is built.
- `package.json`'s `build` script runs `prisma generate` explicitly before
  `next build`. Without it, Vercel can restore a cached `node_modules` and
  skip regenerating the Prisma client, so a schema change silently fails to
  type-check on deploy even though it works locally. Keep this in mind if a
  future schema change causes a Vercel-only build failure.
