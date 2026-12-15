# Spec: Monthly Report

- Feature: 04 Report
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Give the welfare desk a clear monthly summary showing how many families were served, area-wise distribution counts, total stock consumed, eligible families still waiting for ration, and a one-click CSV download.

## 2. User stories
- As a supervisor, I want to pick a month (`YYYY-MM`) and see total families served, area counts, stock used, and unserved eligible families, so that I can audit monthly operations.
- As a supervisor, I want to download the monthly report as a CSV file, so that I can archive or share the summary outside the browser.

## 3. Rules
- R22: Count how many families received ration in the requested month (`YYYY-MM`). If none were served, return `0`.
- R23: Count how many families received ration in each of the 5 areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`) in that month, explicitly showing `0` for areas with no distributions.
- R24: Sum how much of each of the 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) was used in that month, explicitly showing `0` for items not used.
- R25: List all currently registered `eligible` families who did not receive ration in that month, preserving their exact registration order. Exclude `review` and `not_eligible` families.
- R26: Allow downloading the selected month's report as a `.csv` file from the report screen.

## 4. Acceptance criteria
- R22-a: Given 2 distributions in `"2026-12"` and 1 distribution in `"2027-01"`, when requesting the report for `"2026-12"`, then `familiesServed` is `2`.
- R22-b: Given no distributions in `"2026-11"`, when requesting the report for `"2026-11"`, then `familiesServed` is `0`.
- R23-a: Given 2 families served in `"Orangi"` and 1 in `"Lyari"` in `"2026-12"`, when checking `byArea`, then `Orangi` is `2`, `Lyari` is `1`, and `Naya Nazimabad`, `Korangi`, and `Malir` are `0`.
- R24-a: Given 1 Small package (10/5/2/2/2) and 1 Large package (20/10/4/4/4) distributed in `"2026-12"`, when checking `stockUsed`, then flour is `30`, rice is `15`, sugar is `6`, oil is `6`, and daal is `6`.
- R24-b: Given no distributions in `"2026-11"`, when checking `stockUsed`, then all 5 items are `0`.
- R25-a: Given 3 eligible families registered in order (`F1`, `F2`, `F3`), plus 1 `review` and 1 `not_eligible` family, and only `F2` received ration in `"2026-12"`, when checking `notServed`, then it returns `["F1-CNIC", "F3-CNIC"]` in registration order (excluding `F2`, `review`, and `not_eligible`).
- R25-b: Given all registered eligible families received ration in `"2026-12"`, when checking `notServed`, then it returns an empty array `[]`.
- R26-a: Given a monthly report on the `/report` screen, when clicking Download CSV, then a valid CSV file (e.g., `ration-report-2026-12.csv`) containing the month's summary, area breakdown, stock used, and masked unserved CNICs is downloaded.

## 5. Edge cases
- On the `/report` screen, unserved eligible family CNICs must be masked (`42101-*******-1`) per R9, while `getMonthlyReport(month)` returns raw CNIC strings in `notServed` per the `RationDesk` contract.
- `byArea` and `stockUsed` returned by `getMonthlyReport(month)` are fresh objects so callers cannot mutate internal state.

## 6. Not included
- Multi-month range comparisons or annual rollups.
- Emailing or WhatsApp sharing of reports.
- Editing distributions from the report page.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What should the CSV file contain? | Include the selected month, total families served, counts for all 5 areas, quantities used for all 5 stock items, and the list of unserved eligible families (with masked CNICs). |
| What if a month has zero distributions? | Still show the report with `0` for families served, `0` for every area, `0` for every stock item, and all eligible families listed as not served. |

## 8. Change log
- v1 (2026-12-15): first version