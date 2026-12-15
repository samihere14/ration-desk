# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock validation, initial zero balances, low-stock threshold checks, and package constants in pure TypeScript inside `lib/ration-desk.ts`, isolated inside each `createRationDesk()` instance and persisted alongside `families` in `getData()`. Build the Stock screen in `app/stock/page.tsx` to display all 5 item balances with units, highlight low-stock warnings, allow adding stock, and persist data in `localStorage`. Write failing Vitest tests first before implementing code.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Package constants, `addStock`, `getStock`, `getLowStockItems`, and `stock` persistence in `createRationDesk` / `getData` |
| tests/02-stock.test.ts | new | Vitest tests for R11 to R15 |
| app/stock/page.tsx | new | Stock balances, low-stock warning banner, add-stock form, `localStorage` persistence |

## 3. Data
```json
{
  "families": [],
  "stock": {
    "flour": 50,
    "rice": 25,
    "sugar": 10,
    "oil": 10,
    "daal": 10
  }
}