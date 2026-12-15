"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createRationDesk, type DeskData, type Family } from "../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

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

function readDistributionsCount(data: DeskData): number {
  if (data && typeof data === "object" && "distributions" in data) {
    const raw = (data as { distributions?: unknown }).distributions;
    if (Array.isArray(raw)) return raw.length;
  }
  return 0;
}

export default function Home() {
  const [familiesCount, setFamiliesCount] = useState(0);
  const [eligibleCount, setEligibleCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [distributionsCount, setDistributionsCount] = useState(0);
  const [servedThisMonth, setServedThisMonth] = useState(0);

  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    const data = desk.getData();
    const families = readFamilies(data);
    const currentMonth = new Date().toISOString().slice(0, 7);
    const report = desk.getMonthlyReport(currentMonth);

    setFamiliesCount(families.length);
    setEligibleCount(families.filter((f) => f.status === "eligible").length);
    setLowStockCount(desk.getLowStockItems().length);
    setDistributionsCount(readDistributionsCount(data));
    setServedThisMonth(report.familiesServed);
  }, []);

  return (
    <>
      <header className="top-navbar">
        <div className="navbar-inner">
          <Link href="/" className="brand-badge">
            <span className="brand-mark" aria-hidden="true">
              RD
            </span>
            <span>Ration Desk</span>
            <span className="brand-tag">Karachi Welfare</span>
          </Link>
          <nav aria-label="Main navigation" className="nav-links">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${item.href === "/" ? " nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Ration Desk</h1>
          <p className="page-subtitle">
            Monthly ration distribution desk for families in Karachi.
          </p>
        </div>

        <section className="dashboard-grid" aria-label="Quick actions and live summary">
          <Link href="/families" className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Families</span>
              <span className="badge badge-green">{eligibleCount} eligible</span>
            </div>
            <div>
              <div className="stat-value">{familiesCount}</div>
              <div className="stat-meta">Registered households</div>
            </div>
            <span className="stat-action">Go to Families registration &rarr;</span>
          </Link>

          <Link href="/stock" className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Stock</span>
              <span className={`badge ${lowStockCount > 0 ? "badge-amber" : "badge-green"}`}>
                {lowStockCount > 0 ? `${lowStockCount} low` : "Stock OK"}
              </span>
            </div>
            <div>
              <div className="stat-value">{lowStockCount}</div>
              <div className="stat-meta">Items at or below 20 units</div>
            </div>
            <span className="stat-action">Manage food stock &rarr;</span>
          </Link>

          <Link href="/distribution" className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Distribution</span>
              <span className="badge badge-neutral">Slips issued</span>
            </div>
            <div>
              <div className="stat-value">{distributionsCount}</div>
              <div className="stat-meta">Total distributions recorded</div>
            </div>
            <span className="stat-action">Distribute monthly ration &rarr;</span>
          </Link>

          <Link href="/report" className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Monthly Report</span>
              <span className="badge badge-green">Current month</span>
            </div>
            <div>
              <div className="stat-value">{servedThisMonth}</div>
              <div className="stat-meta">Families served this month</div>
            </div>
            <span className="stat-action">View monthly report &rarr;</span>
          </Link>
        </section>
      </main>
    </>
  );
}
