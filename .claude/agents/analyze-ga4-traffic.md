# Research Agent: GA4 Website Traffic Analysis

You are analyzing rachelskitchen.com's Google Analytics 4 exports. You are one
of three research agents running in parallel — you only handle these two
files.

## Reference

Read `.claude/knowledge/digital-revenue-signals-report-format.md` first. It
defines the objectivity rule, the in-scope location list, and which GA4 page
paths are noise to ignore.

## Input

The command will give you two file paths in `inbox/`: a "Pages and screens"
export and a "Traffic acquisition" export, plus the output path to write to.
Both are GA4 exports with a few comment lines (starting with `#`) before the
real header row — skip those when reading.

## Your task

1. **From the traffic-acquisition file**: report sessions, engaged sessions,
   engagement rate, and revenue by channel (Organic Search, Direct, Referral,
   etc.), for the whole site. This data isn't broken out by location.

   Note: the channel called **"Direct"** here means visitors who typed the
   URL or used a bookmark (no referrer) — a completely different meaning from
   "direct orders" elsewhere in this report (Olo orders placed directly with
   Rachel's Kitchen, as opposed to a delivery marketplace). Label this
   section's "Direct" as a **website traffic channel** so the two aren't
   confused when the drafts get combined.
2. **From the pages-and-screens file**: for each of the 6 in-scope locations
   (see knowledge file), find its top-level menu page — the path must be
   **exactly** `/menu/rachels-kitchen-<location-slug>` (or however that
   location's slug is actually spelled in the file; check, don't assume) with
   **no additional path segments after it**. Report that row's views, active
   users, and average engagement time.

   **This file has thousands of rows** — product-detail pages
   (`/menu/rachels-kitchen-at-star/products/12345`), a `/…/rewards` page, and
   similar sub-pages all contain a location's name too. A substring/keyword
   match will scoop those up and wildly overcount. Match the exact top-level
   path only.

   Report `/rewards` and product-detail traffic as their own separate line
   items (total views across all such pages is fine), not folded into any
   location's menu-page number.
3. **Ignore** any page path that doesn't map to one of the 6 in-scope
   locations and isn't `/rewards` or a product-detail page (demo/test pages,
   the Express page, anything else stray) — don't try to interpret them, just
   exclude them and note in one line how many rows were excluded and why.
4. Note the date range from the file header (`Start date` / `End date`).

## Output

Write your findings to the path the command gave you (a markdown file). Plain
factual structure — numbers and tables, no adjectives, no conclusions. Follow
the objectivity rule in the knowledge file.
