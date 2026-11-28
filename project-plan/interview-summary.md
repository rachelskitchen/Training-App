# Employee Training App – what we learned

- **The task**: build an employee app that replaces the Kiwi training system, starting with new-hire training.
- **Goal**: new hires watch videos and pass a test proving they learned the material, with no partial credit.
- **Audience**: employees (taking the training, on their own phones) and managers/head office (seeing who's finished and who's passed or failed).
- **Why it matters**: Kiwi is being retired, so this has to be able to stand in for it; head office also wants visibility into training completion that they don't reliably get today.
- **Scale**: 2 restaurants to start, about 20 employees each (~40 people).
- **Data needed**: training content exported from Kiwi — videos, slides, and quiz questions, exact file formats still to be confirmed once the export is in hand.
- **"Done well" means**:
  - V1 ships with the existing Kiwi content as-is — richer, deeper scenarios are a later improvement, not a V1 blocker
  - The head-office team can easily add new content themselves going forward — this is the priority, more than polishing what's there today
  - Employees must score 100% to pass, retaking as many times as needed
  - Managers/head office get a clear pass/fail, completed/not-completed view per employee
  - Available in English and Spanish
  - Works on an employee's own phone, with email + PIN sign-in
- **Approach chosen**: Option A – training first (new-hire videos + tests, manager/head-office results view, English and Spanish). Chosen because the content already exists to build from, it's the piece directly replacing Kiwi, and the login/language/results-tracking foundation it needs will also serve the other three pieces (ongoing training, ops support, clock-in exercise) later.
- **Explicitly out of scope for V1**: rewriting/deepening the training content itself, ongoing/new training rollout beyond the initial set, the ops-support knowledge base, the clock-in skill-sharpener exercise, and any technical link to Toast (clock-in stays a manual step in Toast, unconnected to this app).

## Ideas not taken
- **B – daily use first**: clock-in exercise + ops Q&A helper. Used every shift, but Kiwi would still be needed and content must be written from scratch.
- **C – thin slice of all four**: whole app feels real, but nothing is finished enough to replace Kiwi.
