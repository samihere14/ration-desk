"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Navbar } from "../../components/ui/Navbar";
import {
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Item,
} from "../../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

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
      <Navbar activeHref="/distribution" />

      <main className="page-container">
        <div className="page-header page-header-row">
          <div>
            <h1 className="page-title">Distribution</h1>
            <p className="page-subtitle">
              Issue monthly ration packages and generate verified distribution slips.
            </p>
          </div>
          <div className="status-chip tabular-nums">
            <span className="status-dot" aria-hidden="true" />
            <span>{distributions.length} issued</span>
          </div>
        </div>

        {error && (
          <div role="alert" className="alert alert-error">
            <svg
              className="callout-icon"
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
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {receipt && (
          <div role="status" className="receipt-ticket">
            <div className="receipt-ticket-header">
              <span className="receipt-ticket-title">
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
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>Ration Issued</span>
              </span>
              <span className="slip-pill">{receipt.slip}</span>
            </div>
            <hr className="receipt-ticket-divider" />
            <div className="receipt-ticket-rows">
              <div className="receipt-ticket-row">
                <span className="receipt-ticket-label">Masked CNIC</span>
                <span className="receipt-ticket-value mono-text">{receipt.maskedCnic}</span>
              </div>
              <div className="receipt-ticket-row">
                <span className="receipt-ticket-label">Package Issued</span>
                <span className="receipt-ticket-value">{formatPackage(receipt.pkg)}</span>
              </div>
            </div>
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
                className="form-input mono-text"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="form-input mono-text"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Distribute Ration
              </button>
            </div>
          </form>
        </section>

        <section className="table-card">
          <div className="table-card-header">
            <div>
              <h2 className="card-title">Recent Distributions</h2>
              <p className="card-subtitle">Verified ration slips issued at this desk</p>
            </div>
            <span className="badge badge-neutral tabular-nums">{distributions.length} total</span>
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
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <path d="M14 2v6h6" />
                            <path d="M16 13H8" />
                            <path d="M16 17H8" />
                          </svg>
                        </span>
                        <span>No distributions recorded yet.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...distributions].reverse().map((dist) => (
                    <tr key={dist.slip}>
                      <td>
                        <span className="slip-pill">{dist.slip}</span>
                      </td>
                      <td className="mono-text">{maskCnic(dist.cnic)}</td>
                      <td className="mono-text">{dist.date}</td>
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
