"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Status,
} from "../../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

function formatStatus(status: Status): string {
  if (status === "not_eligible") return "not eligible";
  return status;
}

function statusBadgeClass(status: Status): string {
  if (status === "eligible") return "badge badge-green";
  if (status === "review") return "badge badge-amber";
  return "badge badge-red";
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
                className={`nav-link${item.href === "/families" ? " nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Families</h1>
          <p className="page-subtitle">
            Register households and review eligibility status with masked CNIC privacy.
          </p>
        </div>

        {error && (
          <div role="alert" className="alert alert-error">
            {error}
          </div>
        )}

        {statusMessage && (
          <div role="status" className="alert alert-success">
            {statusMessage}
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
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span className="form-label">Phone</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
                className="form-input"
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

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Registered Families</h2>
              <p className="card-subtitle">{families.length} household(s) on record</p>
            </div>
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
                      No families registered yet.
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
