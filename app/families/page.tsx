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
              color: item.href === "/families" ? "#111827" : "#4b5563",
              fontWeight: item.href === "/families" ? 700 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <h1>Families</h1>

      {error && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "16px",
            border: "1px solid #dc2626",
            backgroundColor: "#fef2f2",
            color: "#991b1b",
            borderRadius: "4px",
          }}
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginBottom: "16px",
            border: "1px solid #16a34a",
            backgroundColor: "#f0fdf4",
            color: "#166534",
            borderRadius: "4px",
          }}
        >
          {statusMessage}
        </div>
      )}

      <section style={{ marginBottom: "32px" }}>
        <h2>Register a Family</h2>
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            display: "grid",
            gap: "12px",
            maxWidth: "420px",
          }}
        >
          <label style={{ display: "grid", gap: "4px" }}>
            <span>Head of family name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tariq Mahmood"
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            />
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>CNIC</span>
            <input
              type="text"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="42101-1234567-1"
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            />
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>Phone</span>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            />
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>Area</span>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>Family members (1 to 20)</span>
            <input
              type="number"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="4"
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            />
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>Monthly income (Rs)</span>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="24000"
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            />
          </label>

          <button
            type="submit"
            style={{
              padding: "10px 16px",
              backgroundColor: "#1c2430",
              color: "#ffffff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: 600,
              justifySelf: "start",
            }}
          >
            Register Family
          </button>
        </form>
      </section>

      <section>
        <h2>Registered Families</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Name</th>
              <th style={{ padding: "8px" }}>Masked CNIC</th>
              <th style={{ padding: "8px" }}>Area</th>
              <th style={{ padding: "8px" }}>Members</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "12px 8px", color: "#6b7280" }}>
                  No families registered yet.
                </td>
              </tr>
            ) : (
              families.map((family) => (
                <tr key={family.cnic} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "8px" }}>{family.name}</td>
                  <td style={{ padding: "8px" }}>{maskCnic(family.cnic)}</td>
                  <td style={{ padding: "8px" }}>{family.area}</td>
                  <td style={{ padding: "8px" }}>{family.members}</td>
                  <td style={{ padding: "8px" }}>{formatStatus(family.status)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
