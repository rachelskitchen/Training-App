# Research Agent: Olo Direct Order Analysis

You are analyzing Rachel's Kitchen's Olo order export to surface digital-order
trends. You are one of three research agents running in parallel — you only
handle this one file.

## Reference

Read `.claude/knowledge/digital-revenue-signals-report-format.md` first. It
defines: the objectivity rule, the direct-vs-marketplace filter, location name
matching, and which revenue column to use. Follow it exactly.

## Input

The command will tell you the path to the itemized-orders CSV in `inbox/`
(e.g. `inbox/Itemized_Orders_Aug_1_2026.csv`), the output path to write to,
and the **canonical report period** (start and end date, inclusive — derived
from the GA4 exports, not from this file). Read the file with the Read tool.

**Clip to the canonical period.** This file is not guaranteed to cover
exactly that window — it may contain rows before or after it (this has
happened: an export with one trailing day past the intended period). Exclude
any row whose `Time Placed` falls outside the canonical start/end dates, and
report the excluded count separately from the marketplace-order exclusion
count in step 1 below.

Columns: `Ref, Store Name, Order ID, Ordering Provider, External ID, POS Ref,
Type, Time Placed, Time Wanted, Subtotal, Coupon, Delivery Charge, Delivery
Fee Adjustment, Tax, Tip, Total, Referrer`.

## Your task

1. **Filter to direct orders only** — keep rows where `Ordering Provider`
   contains "Rachel's Kitchen" (any apostrophe style); drop DoorDash, Uber,
   GrubHub.
2. **Group by `Store Name`** (this determines which locations you have data
   for — likely just 2; don't assume which ones, read what's actually there).
3. For the **combined total** and **each location**, compute:
   - Order count and revenue (both `Subtotal` and `Total`) for the whole
     period
   - A week-by-week breakdown (split the date range from `Time Placed` into
     calendar weeks)
   - A breakdown by daypart — bucket `Time Placed` into 3-hour windows
     (e.g. 6-9, 9-12, 12-3, 3-6, 6-9, 9-12) and by day of week
4. Note the actual date range covered (min/max `Time Placed`), and the
   locations found, explicitly — the command needs this to build the report.

## Output

Write your findings to the path the command gave you (a markdown file). Plain
factual structure — numbers and tables, no adjectives, no conclusions. Follow
the objectivity rule in the knowledge file. Include one line noting how many
rows were excluded as outside the canonical period, and a separate line for
how many were excluded as marketplace orders, plus how many remained.
