/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return cnic.replace(/^(\d{5})-(\d{7})-(\d)$/, "$1-*******-$3");
}

function validateFamilyInput(input: FamilyInput): string | null {
  if (typeof input.name !== "string" || input.name.trim().length === 0) {
    return "Head of family name is required";
  }
  if (typeof input.cnic !== "string" || !/^\d{5}-\d{7}-\d$/.test(input.cnic)) {
    return "CNIC must be in the format 42101-1234567-1";
  }
  if (typeof input.phone !== "string" || !/^03\d{9}$/.test(input.phone)) {
    return "Phone must be 11 digits starting with 03";
  }
  if (!AREAS.includes(input.area as Area)) {
    return "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir";
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Family members must be a whole number from 1 to 20";
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return "Monthly income must be a whole number of rupees (0 or more)";
  }
  return null;
}

function calculateStatus(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

function readSavedFamilies(saved?: DeskData): Family[] {
  if (saved && typeof saved === "object" && "families" in saved) {
    const raw = (saved as { families?: unknown }).families;
    if (Array.isArray(raw)) {
      return raw.map((family) => ({ ...(family as Family) }));
    }
  }
  return [];
}

const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function readSavedStock(saved?: DeskData): Record<Item, number> {
  const stock = createEmptyStock();
  if (saved && typeof saved === "object" && "stock" in saved) {
    const raw = (saved as { stock?: unknown }).stock;
    if (raw && typeof raw === "object") {
      for (const item of ITEMS) {
        const val = (raw as Record<string, unknown>)[item];
        if (typeof val === "number" && Number.isFinite(val) && val > 0) {
          stock[item] = val;
        }
      }
    }
  }
  return stock;
}

type DistributionRecord = {
  cnic: string;
  date: string;
  month: string;
  slip: string;
  package: Record<Item, number>;
};

function readSavedDistributions(saved?: DeskData): DistributionRecord[] {
  if (saved && typeof saved === "object" && "distributions" in saved) {
    const raw = (saved as { distributions?: unknown }).distributions;
    if (Array.isArray(raw)) {
      return raw.map((d) => {
        const rec = d as DistributionRecord;
        return { ...rec, package: { ...rec.package } };
      });
    }
  }
  return [];
}

function isValidDate(date: string): boolean {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function formatSlipNumber(num: number): string {
  return `SLIP-${String(num).padStart(4, "0")}`;
}

function getNextSlipNumber(distributions: DistributionRecord[]): number {
  let max = distributions.length;
  for (const dist of distributions) {
    const match = /^SLIP-(\d+)$/.exec(dist.slip);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed > max) max = parsed;
    }
  }
  return max + 1;
}

function createEmptyByArea(): Record<Area, number> {
  return {
    "Naya Nazimabad": 0,
    Orangi: 0,
    Korangi: 0,
    Lyari: 0,
    Malir: 0,
  };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = readSavedFamilies(saved);
  const stock: Record<Item, number> = readSavedStock(saved);
  const distributions: DistributionRecord[] = readSavedDistributions(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const error = validateFamilyInput(input);
      if (error) return { ok: false, error };

      if (families.some((f) => f.cnic === input.cnic)) {
        return { ok: false, error: "A family with this CNIC is already registered" };
      }

      const status = calculateStatus(input.income, input.members);
      families.push({ ...input, status });
      return { ok: true, status };
    },
    getFamily(cnic: string): Family | undefined {
      const found = families.find((f) => f.cnic === cnic);
      return found ? { ...found } : undefined;
    },
    addStock(item: string, quantity: number): Result {
      if (!ITEMS.includes(item as Item)) {
        return { ok: false, error: "Item must be one of: flour, rice, sugar, oil, daal" };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0" };
      }
      stock[item as Item] += quantity;
      return { ok: true };
    },
    getStock(): Record<Item, number> {
      return { ...stock };
    },
    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] < 2 * LARGE_PACKAGE[item]);
    },
    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      if (!isValidDate(date)) {
        return { ok: false, error: "Date must be a valid YYYY-MM-DD date" };
      }

      const family = families.find((f) => f.cnic === cnic);
      if (!family) {
        return { ok: false, error: "Family with this CNIC is not registered" };
      }

      if (family.status !== "eligible") {
        return { ok: false, error: "Only eligible families can receive ration" };
      }

      const month = date.slice(0, 7);
      if (distributions.some((d) => d.cnic === cnic && d.month === month)) {
        return { ok: false, error: "Family has already received ration for this month" };
      }

      const pkg = family.members <= 4 ? SMALL_PACKAGE : LARGE_PACKAGE;
      for (const item of ITEMS) {
        if (stock[item] < pkg[item]) {
          return { ok: false, error: `Insufficient ${item} in stock` };
        }
      }

      for (const item of ITEMS) {
        stock[item] -= pkg[item];
      }

      const slip = formatSlipNumber(getNextSlipNumber(distributions));
      const packageCopy = { ...pkg };
      distributions.push({ cnic, date, month, slip, package: packageCopy });

      return { ok: true, slip, package: { ...pkg } };
    },
    getMonthlyReport(month: string): MonthlyReport {
      const byArea = createEmptyByArea();
      const stockUsed = createEmptyStock();
      const monthly = distributions.filter((d) => d.date.startsWith(month));
      const servedCnics = new Set(monthly.map((d) => d.cnic));

      for (const dist of monthly) {
        const family = families.find((f) => f.cnic === dist.cnic);
        if (family && AREAS.includes(family.area as Area)) {
          byArea[family.area as Area] += 1;
        }
        for (const item of ITEMS) {
          stockUsed[item] += dist.package[item];
        }
      }

      const notServed = families
        .filter((f) => f.status === "eligible" && !servedCnics.has(f.cnic))
        .map((f) => f.cnic);

      return {
        familiesServed: monthly.length,
        byArea,
        stockUsed,
        notServed,
      };
    },
    getData(): DeskData {
      return {
        families: families.map((f) => ({ ...f })),
        stock: { ...stock },
        distributions: distributions.map((d) => ({ ...d, package: { ...d.package } })),
      };
    },
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Formats a monthly report as CSV with masked CNICs for unserved eligible families. */
export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  families: Family[] = []
): string {
  const familyByCnic = new Map(families.map((f) => [f.cnic, f]));
  const lines: string[] = [
    "Metric,Value",
    `Month,${escapeCsvCell(month)}`,
    `Families Served,${report.familiesServed}`,
    "",
    "Area,Families Served",
    ...AREAS.map((area) => `${escapeCsvCell(area)},${report.byArea[area]}`),
    "",
    "Item,Quantity Used",
    ...ITEMS.map((item) => `${escapeCsvCell(item)},${report.stockUsed[item]}`),
    "",
    "Unserved Eligible Masked CNIC,Name",
    ...report.notServed.map((cnic) => {
      const name = familyByCnic.get(cnic)?.name ?? "";
      return `${escapeCsvCell(maskCnic(cnic))},${escapeCsvCell(name)}`;
    }),
  ];
  return lines.join("\n");
}
