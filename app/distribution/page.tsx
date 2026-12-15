"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  createRationDesk,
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

type SavedDistribution = {
  cnic: string;
  date: string;
  month: string;
  slip: string;
  package: Record<Item, number>;
};

type Receipt = {
  slip: string;
  maskedCnic: string;
  pkg: Record<Item, number>;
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

function readDistributions(data: DeskData): SavedDistribution[] {
  if (data && typeof data === "object" && "distributions" in data) {
    const raw = (data as { distributions?: unknown }).distributions;
    if (Array.isArray(raw)) return raw as SavedDistribution[];
  }
  return [];
}

function formatPackage(pkg: Record<Item, number>): string {
  const size = pkg.flour === 10 ? "Small" : "Large";
  return `${size} (flour: ${pkg.flour} kg, rice: ${pkg.rice} kg, sugar: ${pkg.sugar} kg, oil: ${pkg.oil} L, daal: ${pkg.daal} kg)`;
}

export default function DistributionPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [distributions, setDistributions] = useState<SavedDistribution[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    setDate(new Date().toISOString().slice(0, 10));
    const desk = createRationDesk(loadSavedData());
    const data = desk.getData();
    setFamilies(readFamilies(data));
    setDistributions(readDistributions(data));
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setReceipt(null);

    const desk = createRationDesk(loadSavedData());
    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const updatedData = desk.getData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    } catch {
      setError("Could not save to browser storage.");
      return;
    }

    setFamilies(readFamilies(updatedData));
    setDistributions(readDistributions(updatedData));
    setReceipt({
      slip: result.slip,
      maskedCnic: maskCnic(cnic),
      pkg: result.package,
    });
    setCnic("");
  }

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
                className={`nav-link${item.href === "/distribution" ? " nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Distribution</h1>
          <p className="page-subtitle">
            Issue monthly ration packages and generate verified distribution slips.
          </p>
        </div>

        {error && (
          <div role="alert" className="alert alert-error">
            {error}
          </div>
        )}

        {receipt && (
          <div role="status" className="alert alert-success">
            <strong>Ration Issued</strong>{" "}
            <span className="slip-pill" style={{ margin: "0 6px" }}>
              {receipt.slip}
            </span>
            | CNIC: <span className="mono-text">{receipt.maskedCnic}</span> |{" "}
            {formatPackage(receipt.pkg)}
          </div>
        )}

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Distribute Ration</h2>
              <p className="card-subtitle">
                Select a registered family or enter a CNIC to issue this month&apos;s package.
              </p>
            </div>
          </div>
          <form onSubmit={handleSubmit} noValidate className="form-grid">
            {families.length > 0 && (
              <label className="form-field form-field-full">
                <span className="form-label">Quick-select registered family (optional)</span>
                <select
                  value={families.some((f) => f.cnic === cnic) ? cnic : ""}
                  onChange={(e) => setCnic(e.target.value)}
                  className="form-select"
                >
                  <option value="">-- Choose a family --</option>
                  {families.map((family) => (
                    <option key={family.cnic} value={family.cnic}>
                      {family.name} ({maskCnic(family.cnic)})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="form-field">
              <span className="form-label">CNIC</span>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="42101-1234567-1"
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Distribute Ration
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Distributions</h2>
              <p className="card-subtitle">{distributions.length} slip(s) issued</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Slip #</th>
                  <th>Masked CNIC</th>
                  <th>Date</th>
                  <th>Package</th>
                </tr>
              </thead>
              <tbody>
                {distributions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="table-empty">
                      No distributions recorded yet.
                    </td>
                  </tr>
                ) : (
                  [...distributions].reverse().map((dist) => (
                    <tr key={dist.slip}>
                      <td>
                        <span className="slip-pill">{dist.slip}</span>
                      </td>
                      <td className="mono-text">{maskCnic(dist.cnic)}</td>
                      <td>{dist.date}</td>
                      <td>{formatPackage(dist.package)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
