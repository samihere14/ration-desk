"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Navbar } from "../components/ui/Navbar";
import { createRationDesk, type DeskData, type Family } from "../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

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
      <Navbar activeHref="/" />

      <main className="page-container">
        <div className="page-header page-header-row">
          <div>
            <h1 className="page-title">Ration Desk</h1>
            <p className="page-subtitle">
              Monthly ration distribution desk for families in Karachi.
            </p>
          </div>
          <div className="status-chip">
            <span className="status-dot" aria-hidden="true" />
            <span>Desk Active</span>
          </div>
        </div>

        <section className="hero-banner" aria-label="Operations overview">
          <div>
            <div className="hero-eyebrow">Operations Command</div>
            <h2 className="hero-title">Transparent Monthly Ration Distribution</h2>
            <p className="hero-desc">
              Verify family eligibility, prevent duplicate monthly issues, and track staple stock thresholds in real time.
            </p>
          </div>
          <Link href="/distribution" className="btn btn-primary">
            Issue Ration
          </Link>
        </section>

        <section className="dashboard-grid" aria-label="Quick actions and live summary">
          <Link href="/families" className="stat-card">
            <div className="stat-card-top">
              <span className="stat-card-identity">
                <span className="kpi-icon-wrap" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <span className="stat-label">Families</span>
              </span>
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
              <span className="stat-card-identity">
                <span className="kpi-icon-wrap" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                    <path d="m3.3 7 8.7 5 8.7-5" />
                    <path d="M12 22V12" />
                  </svg>
                </span>
                <span className="stat-label">Stock</span>
              </span>
              <span className={`badge ${lowStockCount > 0 ? "badge-amber" : "badge-emerald"}`}>
                {lowStockCount > 0 ? `${lowStockCount} low` : "In Stock"}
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
              <span className="stat-card-identity">
                <span className="kpi-icon-wrap" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                    <path d="M16 13H8" />
                    <path d="M16 17H8" />
                  </svg>
                </span>
                <span className="stat-label">Distribution</span>
              </span>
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
              <span className="stat-card-identity">
                <span className="kpi-icon-wrap" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 3v18h18" />
                    <path d="m19 9-5 5-4-4-3 3" />
                  </svg>
                </span>
                <span className="stat-label">Monthly Report</span>
              </span>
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
