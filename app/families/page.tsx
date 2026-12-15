"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Navbar } from "../../components/ui/Navbar";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Status,
} from "../../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

function formatStatus(status: Status): string {
  if (status === "not_eligible") return "not eligible";
  return status;
}

function statusBadgeClass(status: Status): string {
  if (status === "eligible") return "badge badge-green";
  if (status === "review") return "badge badge-amber";
  return "badge badge-rose";
}

function readFamilies(data: DeskData): Family[] {
  if (data && typeof data === "object" && "families" in data) {
    const raw = (data as { families?: unknown }).families;
    if (Array.isArray(raw)) return raw as Family[];
  }
  return [];
}

function loadSavedData(): DeskData | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw) as DeskData;
  } catch {
    return undefined;
  }
}

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    setFamilies(readFamilies(desk.getData()));
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const desk = createRationDesk(loadSavedData());
    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: members.trim() === "" ? NaN : Number(members),
      income: income.trim() === "" ? NaN : Number(income),
    });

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
    setStatusMessage(`Family registered. Status: ${formatStatus(result.status)}.`);
    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers("");
    setIncome("");
  }

  return (
    <>
      <Navbar activeHref="/families" />

      <main className="page-container">
        <div className="page-header page-header-row">
          <div>
            <h1 className="page-title">Families</h1>
            <p className="page-subtitle">
              Register households and review eligibility status with masked CNIC privacy.
            </p>
          </div>
          <div className="status-chip tabular-nums">
            <span className="status-dot" aria-hidden="true" />
            <span>{families.length} registered</span>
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

        {statusMessage && (
          <div role="status" className="alert alert-success">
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
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>{statusMessage}</span>
          </div>
        )}

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Register a Family</h2>
              <p className="card-subtitle">Enter household details to compute eligibility.</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} noValidate className="form-grid">
            <label className="form-field">
              <span className="form-label">Head of family name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tariq Mahmood"
                className="form-input"
              />
            </label>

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
              <span className="form-label">Phone</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
                className="form-input mono-text"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Area</span>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="form-select"
              >
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Family members (1 to 20)</span>
              <input
                type="number"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="4"
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Monthly income (Rs)</span>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="24000"
                className="form-input"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Register Family
              </button>
            </div>
          </form>
        </section>

        <section className="table-card">
          <div className="table-card-header">
            <div>
              <h2 className="card-title">Registered Families</h2>
              <p className="card-subtitle">All households verified at this desk</p>
            </div>
            <span className="badge badge-neutral tabular-nums">{families.length} total</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Masked CNIC</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {families.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="table-empty">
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
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <line x1="19" y1="8" x2="19" y2="14" />
                            <line x1="22" y1="11" x2="16" y2="11" />
                          </svg>
                        </span>
                        <span>No families registered yet.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  families.map((family) => (
                    <tr key={family.cnic}>
                      <td style={{ fontWeight: 500 }}>{family.name}</td>
                      <td className="mono-text">{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                      <td>{family.members}</td>
                      <td>
                        <span className={statusBadgeClass(family.status)}>
                          {formatStatus(family.status)}
                        </span>
                      </td>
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
