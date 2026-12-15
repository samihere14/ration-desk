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
              color: item.href === "/distribution" ? "#111827" : "#4b5563",
              fontWeight: item.href === "/distribution" ? 700 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <h1>Distribution</h1>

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

      {receipt && (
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
          <strong>Ration Issued — {receipt.slip}</strong> | CNIC: {receipt.maskedCnic} |{" "}
          {formatPackage(receipt.pkg)}
        </div>
      )}

      <section style={{ marginBottom: "32px" }}>
        <h2>Distribute Ration</h2>
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            display: "grid",
            gap: "12px",
            maxWidth: "420px",
          }}
        >
          {families.length > 0 && (
            <label style={{ display: "grid", gap: "4px" }}>
              <span>Quick-select registered family (optional)</span>
              <select
                value={families.some((f) => f.cnic === cnic) ? cnic : ""}
                onChange={(e) => setCnic(e.target.value)}
                style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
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
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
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
            Distribute Ration
          </button>
        </form>
      </section>

      <section>
        <h2>Recent Distributions</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Slip #</th>
              <th style={{ padding: "8px" }}>Masked CNIC</th>
              <th style={{ padding: "8px" }}>Date</th>
              <th style={{ padding: "8px" }}>Package</th>
            </tr>
          </thead>
          <tbody>
            {distributions.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: "12px 8px", color: "#6b7280" }}>
                  No distributions recorded yet.
                </td>
              </tr>
            ) : (
              [...distributions].reverse().map((dist) => (
                <tr key={dist.slip} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "8px", fontWeight: 600 }}>{dist.slip}</td>
                  <td style={{ padding: "8px" }}>{maskCnic(dist.cnic)}</td>
                  <td style={{ padding: "8px" }}>{dist.date}</td>
                  <td style={{ padding: "8px" }}>{formatPackage(dist.package)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
