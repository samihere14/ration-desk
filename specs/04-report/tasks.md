# Tasks: Monthly Report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22–R26): Write failing tests for all 8 criteria (`R22-a` to `R26-a`) in `tests/04-report.test.ts` | Files: tests/04-report.test.ts | Done when: `npm test` runs and all 8 new tests fail with "Not built yet"
- [x] 2 (R22, R23, R24): Implement `getMonthlyReport(month)` counting `familiesServed`, `byArea` (all 5 areas), and `stockUsed` (all 5 items) | Files: lib/ration-desk.ts | Done when: tests `R22-a` through `R24-b` pass
- [x] 3 (R25, R26): Implement `notServed` eligible family filtering in `getMonthlyReport(month)` and export `formatMonthlyReportCsv()` helper | Files: lib/ration-desk.ts | Done when: all 8 tests in `tests/04-report.test.ts` and all Feature 1–3 tests pass
- [x] 4 (R22–R26): Build `/report` page with month picker, area breakdown, stock usage, masked unserved eligible families list, Download CSV button, top nav menu, and `localStorage` persistence | Files: app/report/page.tsx | Done when: manual check on `localhost:3000/report` works and downloads CSV
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green