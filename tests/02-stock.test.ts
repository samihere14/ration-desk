import { describe, expect, it } from "vitest";
import { createRationDesk } from "../lib/ration-desk";

describe("02 Stock", () => {
  it("R11-a: brand-new desk starts all 5 stock items at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-a: adding 50 to flour succeeds and increases flour by 50", () => {
    const desk = createRationDesk();
    const res = desk.addStock("flour", 50);
    expect(res.ok).toBe(true);
    expect(desk.getStock().flour).toBe(50);
  });

  it("R12-b: adding 30 then 20 to rice totals 50 and leaves other items at 0", () => {
    const desk = createRationDesk();
    expect(desk.addStock("rice", 30).ok).toBe(true);
    expect(desk.addStock("rice", 20).ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 50,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-c: quantity 0 is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 25);
    const res = desk.addStock("flour", 0);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock().flour).toBe(25);
  });

  it("R12-d: negative (-5) or fractional (10.5) quantity is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 15);
    for (const qty of [-5, 10.5]) {
      const res = desk.addStock("rice", qty);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getStock().rice).toBe(15);
    }
  });

  it("R12-e: unsupported item tea is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    const before = desk.getStock();
    const res = desk.addStock("tea", 10);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R13-a: Small (10/5/2/2/2) and Large (20/10/4/4/4) package sizes align with low-stock thresholds", () => {
    const desk = createRationDesk();
    // 1 Small package: 10/5/2/2/2 (below 2 Large packages)
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);

    // Bring up to 2 Large packages: 40/20/8/8/8 (2 * 20/10/4/4/4)
    desk.addStock("flour", 30);
    desk.addStock("rice", 15);
    desk.addStock("sugar", 6);
    desk.addStock("oil", 6);
    desk.addStock("daal", 6);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-a: flour at 39 kg (just below 40 kg) is flagged as low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 39);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 8);
    desk.addStock("oil", 8);
    desk.addStock("daal", 8);
    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-b: all items at exact thresholds (40/20/8/8/8) flags no low items", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 40);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 8);
    desk.addStock("oil", 8);
    desk.addStock("daal", 8);
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-c: all items at 0 on a new desk flags all 5 items in standard order", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R15-a: stock never goes below 0 even after refused operations or negative saved data", () => {
    const desk = createRationDesk({
      families: [],
      stock: { flour: -10, rice: 5, sugar: 0, oil: -2, daal: 1 },
    });
    desk.addStock("rice", -100);
    const stock = desk.getStock();
    expect(stock.flour).toBeGreaterThanOrEqual(0);
    expect(stock.rice).toBeGreaterThanOrEqual(0);
    expect(stock.sugar).toBeGreaterThanOrEqual(0);
    expect(stock.oil).toBeGreaterThanOrEqual(0);
    expect(stock.daal).toBeGreaterThanOrEqual(0);
  });
});
