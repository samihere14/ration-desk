# Plan: Distribution Day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` inside `lib/ration-desk.ts` as pure TypeScript business logic with strict pre-checks (date format, registered CNIC, `eligible` status, no prior distribution in the same `YYYY-MM` month, and full stock availability for the family's Small or Large package) before mutating `stock` or appending a distribution record with a sequential slip number (`SLIP-0001`, etc.). Persist `distributions` inside `getData()` and restore them in `createRationDesk(saved)`. Build `/distribution` in `app/distribution/page.tsx` with `localStorage` persistence.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `distribute(cnic, date)`, slip counter, and `distributions` persistence in `createRationDesk` / `getData` |
| tests/03-distribution.test.ts | new | Vitest tests for R16 to R21 |
| app/distribution/page.tsx | new | Distribution form (CNIC, date), slip confirmation banner, error messages, recent slips table |

## 3. Data
```json
{
  "families": [],
  "stock": { "flour": 40, "rice": 25, "sugar": 8, "oil": 8, "daal": 8 },
  "distributions": [
    {
      "slip": "SLIP-0001",
      "cnic": "42101-1234567-1",
      "date": "2026-12-14",
      "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ]
}