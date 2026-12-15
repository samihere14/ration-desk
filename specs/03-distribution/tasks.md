# Tasks: (feature name)

- Plan: specs/(folder)/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16–R21): Write failing tests for all 10 criteria (`R16-a` to `R21-a`) in `tests/03-distribution.test.ts` | Files: tests/03-distribution.test.ts | Done when: `npm test` runs and all 10 new tests fail with "Not built yet"
- [x] 2 (R16, R17, R18): Add date, registered CNIC, eligibility, and same-month duplicate checks in `distribute()` | Files: lib/ration-desk.ts | Done when: `R16-a`, `R16-b`, and `R17-a` pass and remaining `distribute()` logic throws "Not built yet"
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
