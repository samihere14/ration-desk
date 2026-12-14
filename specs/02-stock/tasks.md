# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11–R15): Write failing tests for all 11 criteria (`R11-a` to `R15-a`) in `tests/02-stock.test.ts` | Files: tests/02-stock.test.ts | Done when: `npm test` runs and all 11 new tests fail with "Not built yet"
- [ ] 2 (R11, R12, R15): Implement `getStock()`, `addStock()`, and `stock` persistence in `createRationDesk()` and `getData()` | Files: lib/ration-desk.ts | Done when: tests `R11-a` through `R12-e` and `R15-a` pass
- [ ] 3 (R13, R14): Add package size constants and implement `getLowStockItems()` | Files: lib/ration-desk.ts | Done when: all 11 tests in `tests/02-stock.test.ts` and all Feature 1 tests pass
- [ ] 4 (R11–R15): Build `/stock` page with stock balances, low-stock warnings, add-stock form, top nav menu, and `localStorage` persistence | Files: app/stock/page.tsx | Done when: manual check on `localhost:3000/stock` works and keeps both stock and families after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green