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
- No visibility yet into the real format of the Kiwi export (videos/slides/quiz
  questions) — the content-adding screens were tested with placeholder data and
  may need small tweaks once a real export is in hand.
