# Interview notes – Employee Training App (working name)

Interview done in the Claude folder session; moved here so the build continues in its own folder.

## The idea
An app for employees in the owner's restaurants, covering four things:
1. **New-hire training** – videos, then tests to confirm they learned it.
2. **Ongoing training** – new training appears as new things are rolled out.
3. **Ops support** – a knowledge base that answers employees' questions.
4. **Clock-in skill sharpener** – a 2-minute exercise each person gets when they start their shift.

## Answers
- Not a "repetitive task" automation – it's a real app for staff. Don't ask about repetitive tasks.
- Clock-in is done in Toast POS. **No technical link to Toast** – the exercise is just a step they do at the start of the day.
- New-hire training content already exists, **but needs enhancing**.
- Current training lives in a system called **Kiwi**. The app should **replace Kiwi**. The owner can export the content from Kiwi.
- Employees use **their own phones**.
- Content is maintained by a **small head-office team**.
- **Spanish** support is wanted (English + Spanish).
- Managers and head office need to **see results** (who finished, who passed/failed each test).

## Direction chosen
**Option A – training first.** V1 = new-hire videos + tests, manager/head-office results view, English and Spanish, replacing Kiwi.
Why: the content already exists, it's the part replacing Kiwi, and the logins/languages/results tracking are the foundation the other parts need.

## Ideas not taken
- **B – daily use first**: clock-in exercise + ops Q&A helper. Used every shift, but Kiwi would still be needed and content must be written from scratch.
- **C – thin slice of all four**: whole app feels real, but nothing is finished enough to replace Kiwi.

## More answers
- **Kiwi export format**: not yet nailed down, but will be some mix of videos, slides, and quiz questions.
- **Scale**: initial deployment is 2 restaurants, about 20 employees each (~40 people).

- **Sign-in**: email + PIN.
- **Passing**: must retake the test until they score 100% — no partial pass.
- **"Enhancing" the content means**: the existing scenarios lack depth — too basic. Needs richer, more realistic scenarios, not just a reformat of what Kiwi has.
- **Correction**: don't build the content-depth fix into V1 — ship with what Kiwi already has as-is. What V1 should prioritize instead is making it easy for the head-office team to add new content themselves going forward.

## Data sources (Phase 2.5)
- **Kiwi export**: no connector exists; content (videos/slides/quiz questions) is exported manually and added to the app. Documented in `project-plan/data-source-setup.md`.
- **Employee accounts**: no roster system to pull from — each employee is added manually (by head office/managers) rather than synced from anywhere.
