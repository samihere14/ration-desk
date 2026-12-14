# Spec: Stock

- Feature: 02 Stock
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Let volunteers record incoming food stock for the 5 ration items, see live stock balances, and spot low-stock warnings before supplies run out.

## 2. User stories
- As a volunteer, I want to add arriving stock quantities for each ration item, so that the desk tracks accurate inventory.
- As a volunteer, I want to see current stock levels and low-stock warnings on screen, so that we can reorder items before distribution stops.

## 3. Rules
- R11: The desk tracks exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg). All 5 items start at 0 on a new desk.
- R12: Volunteers add stock by choosing one of the 5 valid items and entering a whole-number quantity greater than 0. Invalid item names, 0, negative numbers, or decimals are refused without changing stock.
- R13: Package sizes per family are defined as:
  - Small (1 to 4 members): 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal.
  - Large (5 or more members): 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal.
- R14: Show a low-stock warning whenever an item has fewer than 2 Large packages remaining (less than 40 kg flour, 20 kg rice, 8 kg sugar, 8 litres oil, or 8 kg daal).
- R15: Stock can never go below 0.

## 4. Acceptance criteria
- R11-a: Given a brand-new desk with no saved data, when checking stock, then flour, rice, sugar, oil, and daal are all 0.
- R12-a: Given a valid item "flour" and quantity 50, when adding stock, then it succeeds and flour increases by 50.
- R12-b: Given a valid item "rice" added twice (30 then 20), when checking stock, then rice is 50 and other items stay 0.
- R12-c: Given quantity 0 (at lower invalid limit), when adding stock, then it is refused with a clear error and stock stays unchanged.
- R12-d: Given quantity -5 (negative) or 10.5 (fractional), when adding stock, then it is refused with a clear error and stock stays unchanged.
- R12-e: Given an unsupported item name "tea", when adding stock, then it is refused with a clear error and stock stays unchanged.
- R13-a: Given the package sizes in R13, when checking package definitions, Small is 10/5/2/2/2 (1–4 members) and Large is 20/10/4/4/4 (5+ members).
- R14-a: Given flour is 39 kg (just below the 40 kg threshold), when checking low-stock items, then "flour" is included in the warning list.
- R14-b: Given flour is 40 kg (at the threshold) and rice is 20 kg, sugar is 8 kg, oil is 8 litres, daal is 8 kg, when checking low-stock items, then no items are flagged as low.
- R14-c: Given all items are at 0 on a new desk, when checking low-stock items, then all 5 items are flagged in order (flour, rice, sugar, oil, daal).
- R15-a: Given stock operations or saved data, when checking stock levels, then no item ever has a negative quantity below 0.

## 5. Edge cases
- Adding stock must preserve already registered families in saved desk data, and registering families must preserve saved stock.
- `getStock()` returns a copy of the stock object so outside callers cannot mutate internal desk balances directly.
- Two separate desk instances keep completely isolated stock balances.

## 6. Not included
- Subtracting stock during ration distribution (covered in Feature 3).
- Deleting or editing past stock entries.
- Supplier details or purchase prices.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What stock level counts as "running low" for R14? | Whenever an item drops below enough for 2 Large packages: less than 40 kg flour, 20 kg rice, 8 kg sugar, 8 litres oil, or 8 kg daal. |
| Should low-stock items be returned in a fixed order? | Yes, follow the standard item order: flour, rice, sugar, oil, daal. |
| Can a volunteer add stock to multiple items in one submission or one item at a time? | One item and quantity per submission is fine. |
| Is there a maximum limit on how much stock can be added at once? | No upper limit, any whole number above 0 is allowed. |

## 8. Change log
- v1 (2026-12-15): first version