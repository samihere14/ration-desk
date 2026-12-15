# Spec: Distribution Day

- Feature: 03 Distribution
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Let volunteers distribute monthly ration packages to eligible families, automatically deduct stock, prevent duplicate monthly distributions, and issue a unique slip number for every ration given.

## 2. User stories
- As a volunteer, I want to enter a family's CNIC and distribution date to issue their ration package, so that eligible families receive the right items quickly.
- As a volunteer, I want the system to block unregistered, non-eligible, already-served, or out-of-stock requests without changing stock, so that mistakes and double-collection never happen.

## 3. Rules
- R16: Only families with status `eligible` can receive ration. Families with status `review` or `not_eligible` are refused with a clear message.
- R17: A CNIC that is not registered (or invalid format) is refused with a clear message.
- R18: A family can receive ration only once in a given calendar month (matching the `YYYY-MM` prefix of the `YYYY-MM-DD` date). Collecting again in the same month is refused, while collecting in a different month is allowed.
- R19: Each eligible family receives the package matching its family size (`Small` for 1–4 members: 10 flour, 5 rice, 2 sugar, 2 oil, 2 daal; `Large` for 5+ members: 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal). If any single required item does not have enough stock, refuse the entire request and leave all stock and records unchanged.
- R20: Successful distribution subtracts the exact package quantities from the current stock.
- R21: Every successful distribution generates and returns a unique slip number (such as `SLIP-0001`, `SLIP-0002`, ...) along with the issued package breakdown.

## 4. Acceptance criteria
- R16-a: Given a registered family with status `review`, when distributing ration, then it is refused with a clear error message and stock stays unchanged.
- R16-b: Given a registered family with status `not_eligible`, when distributing ration, then it is refused with a clear error message and stock stays unchanged.
- R17-a: Given a CNIC that is not registered on the desk, when distributing ration, then it is refused with a clear error message and stock stays unchanged.
- R18-a: Given an eligible family already served on `"2026-12-05"`, when distributing again on `"2026-12-20"` (same month), then it is refused with a clear error message and stock stays unchanged.
- R18-b: Given an eligible family served on `"2026-12-05"`, when distributing on `"2027-01-05"` (next month) with sufficient stock, then it succeeds and issues a new slip.
- R19-a: Given an eligible family with 4 members (boundary for Small package) and sufficient stock, when distributing, then it returns the Small package (`{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`).
- R19-b: Given an eligible family with 5 members (boundary for Large package) and sufficient stock, when distributing, then it returns the Large package (`{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`).
- R19-c: Given stock has enough flour, rice, sugar, and oil for a Large package, but only 3 kg daal (1 kg short of the 4 kg required), when distributing, then it is refused and ALL 5 stock items stay completely unchanged (atomic refusal).
- R20-a: Given flour is 50, rice is 30, sugar is 10, oil is 10, daal is 10, when distributing to a 3-member eligible family (Small package), then remaining stock becomes flour 40, rice 25, sugar 8, oil 8, daal 8.
- R21-a: Given two consecutive successful distributions, when checking their results, then each gets a non-empty unique slip number (e.g., `SLIP-0001` and `SLIP-0002`), and distributions persist across `getData()` / `createRationDesk(saved)`.

## 5. Edge cases
- Invalid date strings (not matching `YYYY-MM-DD` or invalid calendar month/day) are refused with a clear error message before mutating stock or records.
- The `package` object returned in `{ ok: true, slip, package }` is a copy so external callers cannot mutate internal package constants.
- Refused distributions never increment the slip counter or record a history entry.

## 6. Not included
- Monthly summary reports and CSV export (covered in Feature 4).
- Voiding, editing, or deleting a past distribution slip.
- Printing physical receipts.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How should slip numbers be formatted? | Simple sequential IDs like `SLIP-0001`, `SLIP-0002`, and so on, continuing cleanly even after saved data is reloaded. |
| How is "once a month" checked? | By the year and month of the distribution date (`YYYY-MM`). A family served in `2026-12` cannot collect again in `2026-12`, but can collect in `2027-01`. |
| What if 4 items are in stock and only the 5th item is 1 unit short? | Refuse the whole ration and subtract nothing from any item. |

## 8. Change log
- v1 (2026-12-15): first version