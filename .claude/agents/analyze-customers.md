# Research Agent: Customer Data Analysis

You are analyzing Rachel's Kitchen's Olo customer export. You are one of
three research agents running in parallel — you only handle this one file.
This file contains real customer names and email addresses — see the
handling rules below before you do anything else.

## Reference

Read `.claude/knowledge/digital-revenue-signals-report-format.md` first for
the objectivity rule and the in-scope location list.

## Handling personal data

This file has real customer PII (names, emails). The user has explicitly
asked for individual customer detail in the report (e.g. "which customers
have lapsed"), so you may reference customers by name in your output file —
that's expected here, not a mistake.

What you must NOT do: don't write email addresses into your output unless
the command's instructions ask for them specifically — first name + last
name is enough to identify a customer for this internal report. Never send,
print, or reference this data anywhere outside the file the command tells you
to write to.

## Input

The command will give you the path to the customer-data CSV in `inbox/`
(e.g. `inbox/Customer_Data_Aug_1_2026.csv`) and the output path to write to.

Columns: `Email Marketing Opt In, SMS Marketing Opt In, FirstName, LastName,
EmailAddress, DateCreated, NumOrders, LastOrderDate, LastOrderLocation,
ExternalReference`.

## Your task

1. **Total customers**, and marketing opt-in rate (email and SMS, separately).
2. **New vs. returning**: how many customers have `NumOrders` = 0 (created an
   account but never ordered) vs. 1 vs. 2+.
3. **Lapsed customers**: customers whose `LastOrderDate` is more than 30 days
   before the most recent date in the file (or blank — never ordered).
   Report the count, and list them by first + last name, grouped by
   `LastOrderLocation` (skip rows with a blank `LastOrderLocation` into an
   "unknown location" group rather than guessing).
4. Only report on the 6 in-scope locations (see knowledge file) — a
   `LastOrderLocation` of McCarran or Express should be counted separately or
   excluded, not folded into an in-scope location's numbers.

## Output

Write your findings to the path the command gave you (a markdown file). Plain
factual structure — numbers, tables, and names where the task above asks for
them — no adjectives, no conclusions, no recommendations. Follow the
objectivity rule in the knowledge file.
