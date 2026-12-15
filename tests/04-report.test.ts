import { describe, expect, it } from "vitest";
import * as rationDesk from "../lib/ration-desk";
import { createRationDesk, type FamilyInput, type MonthlyReport } from "../lib/ration-desk";

function setupStock(desk: ReturnType<typeof createRationDesk>, qty = 200) {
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

describe("04 Report", () => {
  it("R22-a: counts only distributions in the requested month (2 in 2026-12, 1 in 2027-01)", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2" }));

    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-10");
    desk.distribute("42101-1111111-1", "2027-01-05");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(2);
  });

  it("R22-b: returns 0 familiesServed when a month has no distributions", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-11");
    expect(report.familiesServed).toBe(0);
  });

  it("R23-a: counts distributions per area and includes 0 for unserved areas", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1", area: "Orangi" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2", area: "Orangi" }));
    desk.registerFamily(makeFamily({ cnic: "42101-3333333-3", area: "Lyari" }));

    desk.distribute("42101-1111111-1", "2026-12-01");
    desk.distribute("42101-2222222-2", "2026-12-02");
    desk.distribute("42101-3333333-3", "2026-12-03");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: sums stock used across 1 Small and 1 Large package in 2026-12", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1", members: 4, income: 24000 })); // Small
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2", members: 5, income: 30000 })); // Large

    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-06");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-b: returns 0 for all 5 stock items when month has no distributions", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-11");
    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R25-a: lists unserved eligible families in registration order, excluding served, review, and not_eligible", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1", members: 4, income: 20000 })); // eligible (F1)
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2", members: 4, income: 20000 })); // eligible (F2)
    desk.registerFamily(makeFamily({ cnic: "42101-3333333-3", members: 4, income: 20000 })); // eligible (F3)
    desk.registerFamily(makeFamily({ cnic: "42101-4444444-4", members: 4, income: 40000 })); // review
    desk.registerFamily(makeFamily({ cnic: "42101-5555555-5", members: 4, income: 60000 })); // not_eligible

    desk.distribute("42101-2222222-2", "2026-12-10");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toEqual(["42101-1111111-1", "42101-3333333-3"]);
  });

  it("R25-b: returns empty notServed array when all eligible families were served", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1", members: 4, income: 20000 }));
    desk.distribute("42101-1111111-1", "2026-12-10");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toEqual([]);
  });

  it("R26-a: formatMonthlyReportCsv includes month, summary, areas, stock used, and masked unserved CNICs", () => {
    const desk = createRationDesk();
    setupStock(desk);
    desk.registerFamily(makeFamily({ cnic: "42101-1111111-1", area: "Orangi" }));
    desk.registerFamily(makeFamily({ cnic: "42101-2222222-2", area: "Lyari" }));
    desk.distribute("42101-2222222-2", "2026-12-10");

    const report = desk.getMonthlyReport("2026-12");
    const mod = rationDesk as Record<string, unknown>;
    expect(typeof mod.formatMonthlyReportCsv).toBe("function");

    const csv = (mod.formatMonthlyReportCsv as (m: string, r: MonthlyReport) => string)(
      "2026-12",
      report
    );
    expect(csv).toContain("2026-12");
    expect(csv).toContain("Orangi");
    expect(csv).toContain("Lyari");
    expect(csv).toContain("flour");
    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1111111-1");
  });
});
