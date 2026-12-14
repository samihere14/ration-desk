# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R9): Write tests for CNIC masking (`R9-a`) | Files: tests/01-families.test.ts | Done when: the tests run and fail with "Not built yet"
- [x] 2 (R9): Build `maskCnic()` | Files: lib/ration-desk.ts | Done when: task 1 tests pass
- [x] 3 (R1, R2, R3, R4, R5, R6): Write tests for family input validation (`R1-a` to `R6-b`) | Files: tests/01-families.test.ts | Done when: the tests run and fail with "Not built yet"
- [x] 4 (R1, R2, R3, R4, R5, R6): Build `createRationDesk()` with `registerFamily()` input validation, `getFamily()`, and `getData()` | Files: lib/ration-desk.ts | Done when: task 3 tests pass
- [ ] 5 (R7, R8, R10): Write tests for duplicate CNIC check, eligibility calculation, and atomic refusal (`R7-a`, `R8-a` to `R8-f`, `R10-a`) | Files: tests/01-families.test.ts | Done when: the tests run and fail
- [ ] 6 (R7, R8, R10): Build duplicate CNIC check, eligibility calculation, and atomic error handling in `registerFamily()` | Files: lib/ration-desk.ts | Done when: task 5 tests pass
- [ ] 7 (R1-R10): Build the families screen with masked CNIC display and save to `localStorage` | Files: app/families/page.tsx, app/page.tsx | Done when: registering a family, seeing masked CNICs, and error messages work by hand, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
