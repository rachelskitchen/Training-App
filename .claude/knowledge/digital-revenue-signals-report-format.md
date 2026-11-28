# digital-revenue-signals — report format & rules

Reference used by the research agents and the command's report-generation
step. Update this file when the report's shape or rules change — don't
hardcode this reasoning into the agents themselves.

## Objectivity rule (non-negotiable)

Report what the data shows — counts, totals, trends, week-over-week and
location-over-location differences. **Never label anything "good," "bad,"
"underperforming," or "an opportunity."** Never invent a recommendation.
The user (and the CEO) draw their own conclusions from the numbers. If a
number seems worth a reader's attention, describe it factually ("Hualapai's
direct order count fell 18% from week 1 to week 4") rather than judging it.

This applies to every section below and to every research agent's draft.

## In-scope locations

Only these 6 Rachel's Kitchen locations are in scope. Never include McCarran
Airport (no digital ordering) or Rachel's Kitchen Express on Sunset (excluded
by user direction), even if they appear in a data source:

1. Rachel's Kitchen at Town Square
2. Rachel's Kitchen at the Trails
3. Rachel's Kitchen on Hualapai
4. Rachel's Kitchen at the District (Henderson)
5. Rachel's Kitchen at Centennial Hills
6. Rachel's Kitchen at the Star (Frisco, TX)

As of the first run, Olo order data only exists for **the Trails** and
**Centennial Hills** — the other 4 have no order data yet. GA4 and the
customer export cover all 6.

## Direct vs. marketplace orders

`Ordering Provider` values seen in Olo's export: `Rachel's Kitchen`, `Kea
(Rachel's Kitchen) - Ordering`, `DoorDash`, `Uber`, `GrubHub`.

**Direct = the provider name contains "Rachel's Kitchen"** (covers both of the
first two). Match case- and apostrophe-insensitively — source data uses a
curly apostrophe (’) inconsistently. **Exclude DoorDash, Uber, and GrubHub**
from every figure in this report — they're marketplace orders, out of scope
per user direction.

## Location name matching

Location names differ in format across files:
- Olo exports: `"Rachel's Kitchen at the Trails"` (curly apostrophe)
- GA4 page paths: slugified, e.g. `/menu/rachels-kitchen-at-trails`

For the GA4 per-location menu-page metric, match the **exact top-level path**
only (e.g. `/menu/rachels-kitchen-at-trails`) — **not** a keyword/substring
match. The pages-and-screens export has thousands of rows, including
product-detail pages and a `/rewards` page, that contain a location's name as
a substring; a loose match will scoop those up and badly overcount. Report
`/rewards` and product-detail traffic as their own line items, not folded
into a location's number.

Ignore near-zero-traffic GA4 page paths that don't correspond to a real
in-scope location and aren't `/rewards` or a product-detail page:
`rachels-kitchen-demo-vendor`, `rachels-kitchen-mealtime-toast-demo-vendor`,
`rachels-kitchen-at-ogden`, and the Express page
(`rachels-kitchen-express-on-sunset`). These are noise or out-of-scope, not
signals to report on.

## Report period

The **canonical report period** is whatever `Start date`/`End date` the GA4
exports state (converted from `YYYYMMDD` to ISO `YYYY-MM-DD`) — not today's
date, and not whatever range happens to appear in the Olo files. The Olo
exports aren't guaranteed to match that window exactly (an Olo export has
previously included a trailing day past the GA4-confirmed period); Olo data
must be clipped to the canonical period, with the excluded-row count reported
separately from the marketplace-order exclusion.

## Terminology: two different things both called "Direct"

GA4's traffic-acquisition channel **"Direct"** (a visitor with no referrer —
typed the URL, used a bookmark) is unrelated to **"direct orders"** (an Olo
order placed with Rachel's Kitchen rather than a delivery marketplace). Label
each clearly in the report so they don't get conflated.

## Revenue figures

Use `Subtotal` for food-revenue comparisons (excludes tax, tip, delivery
charge) and `Total` when reporting the all-in figure. Say which one is being
shown in any given number so the reader isn't left guessing.

## Report structure

`report.md`, in this order:

1. **Combined Overview** — direct-order count, revenue (Subtotal and Total),
   across all locations with Olo data, for the full period, plus a
   week-by-week breakdown within the period.
2. **Per-Location Breakdown** — the same figures, one subsection per location
   that has Olo data (currently: the Trails, Centennial Hills).
3. **Website Traffic & Funnel** — GA4 traffic-acquisition summary
   (site-wide), plus page views/active users for each in-scope location's
   menu page. Add a **conversion** column: direct Olo orders (from section 1)
   ÷ GA4 active users, per location. Where a location has no Olo order data
   this run, show "no order data yet" rather than a blank or a zero — a
   missing-data gap is not the same as zero conversion.
4. **Customer Signals** — from the Olo customer export: total customers,
   marketing opt-in rate, new vs. returning (by `NumOrders`), and customers
   with no order in the last 30 days (by `LastOrderDate`), broken out by
   `LastOrderLocation` where meaningful. Individual customers may be named
   here since the report is for internal use only (user + CEO) — see the
   Data Caveats note on why the underlying file stays out of git regardless.
5. **Data Caveats** — state plainly, every run:
   - Olo order data currently covers only 2 of 6 locations (the Trails,
     Centennial Hills); the rest is pending a fuller data pull
   - Direct orders only — DoorDash/Uber/GrubHub excluded
   - No item-level (menu item) detail available yet
   - This is a one-time look at a fixed 30-day window, not yet a recurring
     weekly report
