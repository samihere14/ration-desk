"use client";

import { useEffect, useState } from "react";
import { Navbar } from "../../components/ui/Navbar";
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
    <>
      <Navbar activeHref="/report" />

      <main className="page-container">
        <div className="page-header page-header-row">
          <div>
            <h1 className="page-title">Monthly Report</h1>
            <p className="page-subtitle">
              Review monthly distribution totals, area coverage, stock consumption, and pending families.
            </p>
          </div>
          <div className="status-chip mono-text">
            <span className="status-dot" aria-hidden="true" />
            <span>{month || "Select month"}</span>
          </div>
        </div>

        <section className="card">
          <div className="report-toolbar">
            <label className="form-field" style={{ minWidth: "220px" }}>
              <span className="form-label">Month</span>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="form-input mono-text"
              />
            </label>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={!month}
              className="btn btn-primary"
            >
              Download CSV
            </button>
          </div>
        </section>

        <section className="kpi-highlight">
          <div>
            <div className="kpi-label">Total Families Served</div>
            <div className="kpi-value">{report.familiesServed}</div>
          </div>
          <span className="badge badge-green mono-text">
            {month || "Select month"}
          </span>
        </section>

        <section className="table-card">
          <div className="table-card-header">
            <h2 className="card-title">Families Served by Area</h2>
            <span className="badge badge-neutral tabular-nums">{AREAS.length} areas</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Families Served</th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td style={{ fontWeight: 500 }}>{area}</td>
                    <td className="mono-text">{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="table-card">
          <div className="table-card-header">
            <h2 className="card-title">Stock Used</h2>
            <span className="badge badge-neutral tabular-nums">{ITEMS.length} items</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Unit</th>
                  <th>Quantity Used</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td style={{ textTransform: "capitalize", fontWeight: 500 }}>{item}</td>
                    <td>{ITEM_UNITS[item]}</td>
                    <td className="mono-text">{report.stockUsed[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="table-card">
          <div className="table-card-header">
            <div>
              <h2 className="card-title">Eligible Families Not Served</h2>
              <p className="card-subtitle">
                Eligible households remaining for this month
              </p>
            </div>
            <span className="badge badge-neutral tabular-nums">
              {report.notServed.length} remaining
            </span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Masked CNIC</th>
                  <th>Area</th>
                  <th>Members</th>
                </tr>
              </thead>
              <tbody>
                {report.notServed.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="table-empty">
                      <div className="empty-state">
                        <span className="empty-state-icon" aria-hidden="true">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                        </span>
                        <span>All eligible families have been served in this month.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  report.notServed.map((cnic) => {
                    const family = familyByCnic.get(cnic);
                    return (
                      <tr key={cnic}>
                        <td style={{ fontWeight: 500 }}>{family?.name ?? "-"}</td>
                        <td className="mono-text">{maskCnic(cnic)}</td>
                        <td>{family?.area ?? "-"}</td>
                        <td>{family?.members ?? "-"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
