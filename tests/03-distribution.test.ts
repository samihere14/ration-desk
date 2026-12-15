import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "../lib/ration-desk";

function setupStock(desk: ReturnType<typeof createRationDesk>, qty = 100) {
  desk.addStock("flour", qty);
  desk.addStock("rice", qty);
  desk.addStock("sugar", qty);
  desk.addStock("oil", qty);
  desk.addStock("daal", qty);
}

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 24000,
    ...overrides,
  };
}

describe("03 Distribution", () => {
  it("R16-a: review family is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    setupStock(desk, 50);
    desk.registerFamily(makeFamily({ members: 4, income: 40000 })); // 10,000/person -> review
    const before = desk.getStock();

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-b: not_eligible family is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    setupStock(desk, 50);
    desk.registerFamily(makeFamily({ members: 4, income: 60000 })); // 15,000/person -> not_eligible
    const before = desk.getStock();

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R17-a: unregistered CNIC is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    setupStock(desk, 50);
    const before = desk.getStock();

    const res = desk.distribute("42101-9999999-9", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R18-a: collecting twice in the same month is refused and stock stays unchanged", () => {
    const desk = createRationDesk();
    setupStock(desk, 100);
    desk.registerFamily(makeFamily());

    const first = desk.distribute("42101-1234567-1", "2026-12-05");
    expect(first.ok).toBe(true);
    const afterFirst = desk.getStock();

    const second = desk.distribute("42101-1234567-1", "2026-12-20");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(afterFirst);
  });

  it("R18-b: collecting in a different month succeeds and issues a new slip", () => {
    const desk = createRationDesk();
    setupStock(desk, 100);
    desk.registerFamily(makeFamily());

    const dec = desk.distribute("42101-1234567-1", "2026-12-05");
    const jan = desk.distribute("42101-1234567-1", "2027-01-05");
    expect(dec.ok).toBe(true);
    expect(jan.ok).toBe(true);
    if (dec.ok && jan.ok) {
      expect(jan.slip.length).toBeGreaterThan(0);
      expect(jan.slip).not.toBe(dec.slip);
    }
  });

  it("R19-a: 4-member eligible family gets Small package (10/5/2/2/2)", () => {
    const desk = createRationDesk();
    setupStock(desk, 100);
    desk.registerFamily(makeFamily({ members: 4, income: 24000 }));

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.package).toEqual({
        flour: 10,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
    }
  });

  it("R19-b: 5-member eligible family gets Large package (20/10/4/4/4)", () => {
    const desk = createRationDesk();
    setupStock(desk, 100);
    desk.registerFamily(makeFamily({ members: 5, income: 30000 }));

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.package).toEqual({
        flour: 20,
        rice: 10,
        sugar: 4,
        oil: 4,
        daal: 4,
      });
    }
  });

  it("R19-c: short on 1 item (daal 3 vs 4) refuses request and leaves all 5 stock items unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 4);
    desk.addStock("daal", 3);
    desk.registerFamily(makeFamily({ members: 5, income: 30000 }));
    const before = desk.getStock();

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R20-a: distributing Small package subtracts exact quantities from stock", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 50);
    desk.addStock("rice", 30);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    desk.registerFamily(makeFamily({ members: 3, income: 18000 }));

    const res = desk.distribute("42101-1234567-1", "2026-12-15");
    expect(res.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 40,
      rice: 25,
      sugar: 8,
      oil: 8,
      daal: 8,
    });
  });

  it("R21-a: consecutive distributions get unique slips and persist across getData / createRationDesk", () => {
    const desk = createRationDesk();
    setupStock(desk, 100);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2" }));
    desk.registerFamily(makeFamily({ cnic: "42101-3333333-3" }));

    const r1 = desk.distribute("42101-1111111-1", "2026-12-10");
    const r2 = desk.distribute("42101-2222222-2", "2026-12-11");
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);

    if (r1.ok && r2.ok) {
      expect(r1.slip.length).toBeGreaterThan(0);
      expect(r2.slip.length).toBeGreaterThan(0);
      expect(r1.slip).not.toBe(r2.slip);

      const reloaded = createRationDesk(desk.getData());
      expect(reloaded.distribute("42101-1111111-1", "2026-12-15").ok).toBe(false);

      const r3 = reloaded.distribute("42101-3333333-3", "2026-12-12");
      expect(r3.ok).toBe(true);
      if (r3.ok) {
        expect(r3.slip.length).toBeGreaterThan(0);
        expect(r3.slip).not.toBe(r1.slip);
        expect(r3.slip).not.toBe(r2.slip);
      }
    }
  });
});
