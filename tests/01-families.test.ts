import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput } from "../lib/ration-desk";

function validFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

describe("01 Families", () => {
  it("R1-a: empty or whitespace-only name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    for (const name of ["", "   "]) {
      const input = validFamily({ name });
      const res = desk.registerFamily(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(input.cnic)).toBeUndefined();
    }
  });

  it("R2-a: valid CNIC 42101-1234567-1 is accepted", () => {
    const desk = createRationDesk();
    const input = validFamily({ cnic: "42101-1234567-1" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(true);
    expect(desk.getFamily(input.cnic)).toBeDefined();
  });

  it("R2-b: CNIC without dashes or wrong digit count is refused and nothing is saved", () => {
    const desk = createRationDesk();
    for (const cnic of ["4210112345671", "4210-1234567-1"]) {
      const input = validFamily({ cnic });
      const res = desk.registerFamily(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(cnic)).toBeUndefined();
    }
  });

  it("R2-c: CNIC with wrong group lengths or letters is refused and nothing is saved", () => {
    const desk = createRationDesk();
    for (const cnic of ["42101-123456-1", "4210a-1234567-1"]) {
      const input = validFamily({ cnic });
      const res = desk.registerFamily(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(cnic)).toBeUndefined();
    }
  });

  it("R3-a: 10-digit phone is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ phone: "0300123456" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R3-b: 11-digit phone not starting with 03 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ phone: "02131234567" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R3-c: 12-digit phone is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ phone: "030012345678" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R3-d: 11-digit phone not starting with 03 (02131234567) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ phone: "02131234567" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R4-a: unknown area Gulshan is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ area: "Gulshan" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R4-b: unsupported area Gulshan is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ area: "Gulshan" });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R5-a: members 0 (just below lower limit) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ members: 0 });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R5-b: members 1 (at lower limit) and 2 (just above lower limit) succeed", () => {
    const desk = createRationDesk();
    const res1 = desk.registerFamily(validFamily({ cnic: "42101-1234567-1", members: 1 }));
    const res2 = desk.registerFamily(validFamily({ cnic: "42101-1234567-2", members: 2 }));
    expect(res1.ok).toBe(true);
    expect(res2.ok).toBe(true);
  });

  it("R5-c: members 19 (just below upper limit) and 20 (at upper limit) succeed", () => {
    const desk = createRationDesk();
    const res19 = desk.registerFamily(validFamily({ cnic: "42101-1234567-3", members: 19 }));
    const res20 = desk.registerFamily(validFamily({ cnic: "42101-1234567-4", members: 20 }));
    expect(res19.ok).toBe(true);
    expect(res20.ok).toBe(true);
  });

  it("R5-d: members 21 (just above upper limit) or 2.5 (not a whole number) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    for (const members of [21, 2.5]) {
      const input = validFamily({ members });
      const res = desk.registerFamily(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(input.cnic)).toBeUndefined();
    }
  });

  it("R5-e: non-whole family members 4.5 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const input = validFamily({ members: 4.5 });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily(input.cnic)).toBeUndefined();
  });

  it("R6-a: income -1 or 15000.50 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    for (const income of [-1, 15000.5]) {
      const input = validFamily({ income });
      const res = desk.registerFamily(input);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
      expect(desk.getFamily(input.cnic)).toBeUndefined();
    }
  });

  it("R6-b: income 0 (at minimum) with 4 members succeeds as eligible", () => {
    const desk = createRationDesk();
    const input = validFamily({ members: 4, income: 0 });
    const res = desk.registerFamily(input);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("eligible");
  });

  it("R7-a: duplicate CNIC is refused and existing family stays unchanged", () => {
    const desk = createRationDesk();
    const first = validFamily({ name: "Tariq Mahmood", cnic: "42101-1111111-1" });
    expect(desk.registerFamily(first).ok).toBe(true);
    const snapshotBefore = desk.getData();

    const duplicate = validFamily({
      name: "Bilal Ahmed",
      cnic: "42101-1111111-1",
      phone: "03009876543",
      area: "Korangi",
      members: 3,
      income: 15000,
    });
    const res = desk.registerFamily(duplicate);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily("42101-1111111-1")?.name).toBe("Tariq Mahmood");
    expect(desk.getData()).toEqual(snapshotBefore);
  });

  it("R8-a: 5 members and income 39995 (Rs 7,999 per person, just below limit) is eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 5, income: 39995 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("eligible");
  });

  it("R8-b: 5 members and income 40000 (Rs 8,000 per person, at limit) is eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 5, income: 40000 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("eligible");
  });

  it("R8-c: 3 members and income 24001 (Rs 8,000.33 per person, just above limit) is review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 3, income: 24001 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("review");
  });

  it("R8-d: 5 members and income 59995 (Rs 11,999 per person, just below review limit) is review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 5, income: 59995 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("review");
  });

  it("R8-e: 5 members and income 60000 (Rs 12,000 per person, at review limit) is review", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 5, income: 60000 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("review");
  });

  it("R8-f: 3 members and income 36001 (Rs 12,000.33 per person, just above review limit) is not_eligible", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(validFamily({ members: 3, income: 36001 }));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.status).toBe("not_eligible");
  });

  it("R9-a: maskCnic masks middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: refused registration leaves desk data unchanged", () => {
    const desk = createRationDesk();
    const first = validFamily({ cnic: "42101-1111111-1" });
    expect(desk.registerFamily(first).ok).toBe(true);
    const snapshotBefore = desk.getData();

    const invalidSecond = validFamily({ cnic: "42101-2222222-2", phone: "0300123" });
    const res = desk.registerFamily(invalidSecond);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getFamily("42101-2222222-2")).toBeUndefined();
    expect(desk.getData()).toEqual(snapshotBefore);
  });
});
