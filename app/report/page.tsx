"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  formatMonthlyReportCsv,
  maskCnic,
  type DeskData,
  type Family,
  type Item,
} from "../../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function loadSavedData(): DeskData | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw) as DeskData;
  } catch {
    return undefined;
  }
}

function readFamilies(data: DeskData): Family[] {
  if (data && typeof data === "object" && "families" in data) {
    const raw = (data as { families?: unknown }).families;
    if (Array.isArray(raw)) return raw as Family[];
  }
  return [];
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [savedData, setSavedData] = useState<DeskData | undefined>(undefined);

  useEffect(() => {
    setMonth(new Date().toISOString().slice(0, 7));
    const desk = createRationDesk(loadSavedData());
    setSavedData(desk.getData());
  }, []);

  const desk = createRationDesk(savedData);
  const families = readFamilies(desk.getData());
  const familyByCnic = new Map(families.map((f) => [f.cnic, f]));
  const report = desk.getMonthlyReport(month || "0000-00");

  function handleDownloadCsv() {
    if (!month) return;
    const csv = formatMonthlyReportCsv(month, report, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <nav
        aria-label="Main navigation"
        style={{
          display: "flex",
          gap: "16px",
          paddingBottom: "12px",
          marginBottom: "24px",
          borderBottom: "1px solid #d1d5db",
        }}
      >
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              textDecoration: "none",
              color: item.href === "/report" ? "#111827" : "#4b5563",
              fontWeight: item.href === "/report" ? 700 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <h1>Monthly Report</h1>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "16px",
          alignItems: "flex-end",
          marginBottom: "24px",
        }}
      >
        <label style={{ display: "grid", gap: "4px" }}>
          <span>Month</span>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
          />
        </label>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={!month}
          style={{
            padding: "10px 16px",
            backgroundColor: "#1c2430",
            color: "#ffffff",
            border: "none",
            borderRadius: "4px",
            cursor: month ? "pointer" : "not-allowed",
            fontWeight: 600,
          }}
        >
          Download CSV
        </button>
      </div>

      <section
        style={{
          padding: "16px",
          marginBottom: "24px",
          border: "1px solid #d1d5db",
          borderRadius: "4px",
          backgroundColor: "#f9fafb",
        }}
      >
        <div style={{ fontSize: "14px", color: "#4b5563" }}>Total Families Served</div>
        <div style={{ fontSize: "28px", fontWeight: 700 }}>{report.familiesServed}</div>
      </section>

      <section style={{ marginBottom: "32px" }}>
        <h2>Families Served by Area</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Area</th>
              <th style={{ padding: "8px" }}>Families Served</th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map((area) => (
              <tr key={area} style={{ borderBottom: "1px solid #e5e7eb" }}>
                <td style={{ padding: "8px" }}>{area}</td>
                <td style={{ padding: "8px" }}>{report.byArea[area]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginBottom: "32px" }}>
        <h2>Stock Used</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Item</th>
              <th style={{ padding: "8px" }}>Unit</th>
              <th style={{ padding: "8px" }}>Quantity Used</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item} style={{ borderBottom: "1px solid #e5e7eb" }}>
                <td style={{ padding: "8px", textTransform: "capitalize" }}>{item}</td>
                <td style={{ padding: "8px" }}>{ITEM_UNITS[item]}</td>
                <td style={{ padding: "8px" }}>{report.stockUsed[item]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Eligible Families Not Served</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>Masked CNIC</th>
              <th style={{ padding: "8px" }}>Area</th>
              <th style={{ padding: "8px" }}>Members</th>
            </tr>
          </thead>
          <tbody>
            {report.notServed.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "12px 8px", color: "#6b7280" }}>
                  All eligible families have been served in this month.
                </td>
              </tr>
            ) : (
              report.notServed.map((cnic) => {
                const family = familyByCnic.get(cnic);
                return (
                  <tr key={cnic} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: "8px" }}>{family?.name ?? "-"}</td>
                    <td style={{ padding: "8px" }}>{maskCnic(cnic)}</td>
                    <td style={{ padding: "8px" }}>{family?.area ?? "-"}</td>
                    <td style={{ padding: "8px" }}>{family?.members ?? "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
