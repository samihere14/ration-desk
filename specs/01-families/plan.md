# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put all family validation, eligibility calculation, duplicate checking, and CNIC masking rules in pure TypeScript inside `lib/ration-desk.ts`, with each desk instance keeping its own isolated state. Build the Families screen in `app/families/page.tsx` to call those functions, display masked CNICs, show clear error messages, and persist desk data in `localStorage`. Write failing Vitest tests for every acceptance criterion first, then implement each piece in small steps.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `maskCnic`, `createRationDesk` (`registerFamily`, `getFamily`, `getData`) |
| tests/01-families.test.ts | new | Vitest tests for R1 to R10 |
| app/families/page.tsx | new | Families registration form, family list with masked CNICs, `localStorage` persistence |
| app/page.tsx | changed | Link to the Families screen |

## 3. Data
```json
{
  "families": [
    {
      "name": "Tariq Mahmood",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 32000,
      "status": "eligible"
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string | Masked CNIC string (`42101-*******-1`) | R9 |
| `createRationDesk(saved?)` | Optional saved `DeskData` | `RationDesk` instance with isolated state | R1–R10 |
| `desk.registerFamily(input)` | `FamilyInput` | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 |
| `desk.getFamily(cnic)` | CNIC string | `Family` or `undefined` | R7 |
| `desk.getData()` | None | `DeskData` snapshot for saving | R10 |

## 5. Screens
A top navigation menu links to Home (`/`), Families (`/families`), Stock (`/stock`), Distribution (`/distribution`), and Report (`/report`). A form on `app/families/page.tsx` has inputs for head name, CNIC, phone, area (dropdown of the 5 areas), family members, and monthly income, plus a Register button. If validation fails, an error message is shown and nothing is saved; on success, the assigned status is shown. Below the form, a list of registered families displays each family's head name, masked CNIC (`42101-*******-1`), area, members, and eligibility status.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: valid head name is accepted | R1-a | tests/01-families.test.ts |
| R1-b: empty or whitespace-only head name is refused | R1-b | tests/01-families.test.ts |
| R2-a: valid CNIC format is accepted | R2-a | tests/01-families.test.ts |
| R2-b: CNIC with 4 digits in first group is refused | R2-b | tests/01-families.test.ts |
| R2-c: CNIC with wrong group lengths or missing dashes is refused | R2-c | tests/01-families.test.ts |
| R3-a: valid 11-digit phone starting with 03 is accepted | R3-a | tests/01-families.test.ts |
| R3-b: 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c: 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d: 11-digit phone not starting with 03 is refused | R3-d | tests/01-families.test.ts |
| R4-a: supported area Orangi is accepted | R4-a | tests/01-families.test.ts |
| R4-b: unsupported area Gulshan is refused | R4-b | tests/01-families.test.ts |
| R5-a: 1 family member is accepted | R5-a | tests/01-families.test.ts |
| R5-b: 0 family members is refused | R5-b | tests/01-families.test.ts |
| R5-c: 20 family members is accepted | R5-c | tests/01-families.test.ts |
| R5-d: 21 family members is refused | R5-d | tests/01-families.test.ts |
| R5-e: non-whole family members 4.5 is refused | R5-e | tests/01-families.test.ts |
| R6-a: whole number monthly income is accepted | R6-a | tests/01-families.test.ts |
| R6-b: negative or fractional monthly income is refused | R6-b | tests/01-families.test.ts |
| R7-a: duplicate CNIC registration is refused | R7-a | tests/01-families.test.ts |
| R8-a: Rs 7,999 per person is eligible | R8-a | tests/01-families.test.ts |
| R8-b: Rs 8,000 per person is eligible | R8-b | tests/01-families.test.ts |
| R8-c: Rs 8,001 per person is review | R8-c | tests/01-families.test.ts |
| R8-d: Rs 11,999 per person is review | R8-d | tests/01-families.test.ts |
| R8-e: Rs 12,000 per person is review | R8-e | tests/01-families.test.ts |
| R8-f: Rs 12,001 per person is not_eligible | R8-f | tests/01-families.test.ts |
| R9-a: maskCnic masks middle 7 digits | R9-a | tests/01-families.test.ts |
| R10-a: refused registration saves nothing and leaves existing families unchanged | R10-a | tests/01-families.test.ts |

## 7. Risks
Floating-point division in income-per-person checks could misclassify boundaries if not compared carefully.
Sharing state across `createRationDesk()` calls would break desk isolation; each desk instance must own its own family list.
Reading `localStorage` during server-side rendering can cause hydration errors; load saved state inside `useEffect`.
