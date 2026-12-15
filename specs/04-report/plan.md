# Plan: Monthly Report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `getMonthlyReport(month)` inside `lib/ration-desk.ts` as pure TypeScript logic that filters `distributions` matching `date.startsWith(month)`, tallies `familiesServed`, initializes all `AREAS` and `ITEMS` to `0` before accumulating `byArea` and `stockUsed`, and filters `families` for `status === "eligible"` whose CNIC was not served in that month. Build `/report` in `app/report/page.tsx` with a `YYYY-MM` month selector, summary cards/tables (masking CNICs per R9), and a pure client-side CSV download helper.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `getMonthlyReport(month)` and optional pure CSV formatter helper |
| tests/04-report.test.ts | new | Vitest tests for R22 to R26 |
| app/report/page.tsx | new | Monthly report UI (`YYYY-MM` picker, summary, area table, stock table, unserved eligible families, Download CSV button) |

## 3. Data
Reads existing `families` and `distributions` stored in `createRationDesk(saved)`:
```json
{
  "familiesServed": 2,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 2,
    "Korangi": 0,
    "Lyari": 0,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 30,
    "rice": 15,
    "sugar": 6,
    "oil": 6,
    "daal": 6
  },
  "notServed": ["42101-1234567-1"]
}