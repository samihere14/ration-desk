2. **`specs/03-distribution/tasks.md` mein yeh paste karein:**

```markdown
# Tasks: Distribution Day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16–R21): Write failing tests for all 10 criteria (`R16-a` to `R21-a`) in `tests/03-distribution.test.ts` | Files: tests/03-distribution.test.ts | Done when: `npm test` runs and all 10 new tests fail with "Not built yet"
- [x] 2 (R16, R17, R18): Implement CNIC, eligibility, date, and monthly duplicate checks in `distribute()` | Files: lib/ration-desk.ts | Done when: tests `R16-a` through `R18-a` pass
- [x] 3 (R19, R20, R21): Implement package selection, atomic stock check/deduction, sequential slip generation, and `distributions` persistence in `getData()` / `createRationDesk()` | Files: lib/ration-desk.ts | Done when: all 10 tests in `tests/03-distribution.test.ts` and all Feature 1 & 2 tests pass
- [x] 4 (R16–R21): Build `/distribution` page with distribution form, slip confirmation banner, masked CNIC history list, top nav menu, and `localStorage` persistence | Files: app/distribution/page.tsx | Done when: manual check on `localhost:3000/distribution` works and keeps families, stock, and slips after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green