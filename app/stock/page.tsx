"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  type DeskData,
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

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const parsedQuantity = quantity.trim() === "" ? NaN : Number(quantity);
    const desk = createRationDesk(loadSavedData());
    const result = desk.addStock(selectedItem, parsedQuantity);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      setError("Could not save to browser storage.");
      return;
    }

    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    const unit = ITEM_UNITS[selectedItem as Item];
    setStatusMessage(`Added ${parsedQuantity} ${unit} of ${selectedItem}.`);
    setQuantity("");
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
              color: item.href === "/stock" ? "#111827" : "#4b5563",
              fontWeight: item.href === "/stock" ? 700 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <h1>Stock</h1>

      {lowItems.length > 0 && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "16px",
            border: "1px solid #d97706",
            backgroundColor: "#fffbeb",
            color: "#92400e",
            borderRadius: "4px",
          }}
        >
          <strong>Low stock warning:</strong> {lowItems.join(", ")}
        </div>
      )}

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
        <h2>Current Stock</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #d1d5db" }}>
              <th style={{ padding: "8px" }}>Item</th>
              <th style={{ padding: "8px" }}>Unit</th>
              <th style={{ padding: "8px" }}>Current Quantity</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => {
              const isLow = lowItems.includes(item);
              return (
                <tr key={item} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={{ padding: "8px", textTransform: "capitalize" }}>{item}</td>
                  <td style={{ padding: "8px" }}>{ITEM_UNITS[item]}</td>
                  <td style={{ padding: "8px" }}>{stock[item]}</td>
                  <td
                    style={{
                      padding: "8px",
                      fontWeight: 600,
                      color: isLow ? "#b45309" : "#15803d",
                    }}
                  >
                    {isLow ? "Low" : "OK"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Add Stock</h2>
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
            <span>Item</span>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              style={{ padding: "8px", border: "1px solid #9ca3af", borderRadius: "4px" }}
            >
              {ITEMS.map((item) => (
                <option key={item} value={item}>
                  {item} ({ITEM_UNITS[item]})
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: "4px" }}>
            <span>Quantity</span>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="50"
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
            Add Stock
          </button>
        </form>
      </section>
    </main>
  );
}
