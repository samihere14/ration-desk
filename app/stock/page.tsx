"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Navbar } from "../../components/ui/Navbar";
import {
  ITEMS,
  createRationDesk,
  type DeskData,
  type Item,
} from "../../lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";
const LOW_STOCK_THRESHOLD = 20;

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

function getStockBarPercent(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity <= 0) return 0;
  return Math.min((quantity / LOW_STOCK_THRESHOLD) * 100, 100);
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
    <>
      <Navbar activeHref="/stock" />

      <main className="page-container">
        <div className="page-header page-header-row">
          <div>
            <h1 className="page-title">Stock</h1>
            <p className="page-subtitle">
              Monitor staple inventory levels and restock items before they run low.
            </p>
          </div>
          <div className="status-chip tabular-nums">
            <span
              className={`status-dot${lowItems.length > 0 ? " status-dot-amber" : ""}`}
              aria-hidden="true"
            />
            <span>{lowItems.length > 0 ? `${lowItems.length} low alert(s)` : "All healthy"}</span>
          </div>
        </div>

        {lowItems.length > 0 && (
          <div role="alert" className="alert alert-warning">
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
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>
              <strong>Low stock warning:</strong> {lowItems.join(", ")}
            </span>
          </div>
        )}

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

        <section className="table-card">
          <div className="table-card-header">
            <div>
              <h2 className="card-title">Current Stock</h2>
              <p className="card-subtitle">Items at or below {LOW_STOCK_THRESHOLD} units are flagged</p>
            </div>
            <span className="badge badge-neutral tabular-nums">{ITEMS.length} items</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Unit</th>
                  <th>Current Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => {
                  const isLow = lowItems.includes(item);
                  const qty = stock[item];
                  const barPct = getStockBarPercent(qty);
                  return (
                    <tr key={item}>
                      <td style={{ textTransform: "capitalize", fontWeight: 500 }}>{item}</td>
                      <td>{ITEM_UNITS[item]}</td>
                      <td>
                        <div className="stock-qty-cell">
                          <span className="mono-text" style={{ minWidth: "36px" }}>
                            {qty}
                          </span>
                          <div className="stock-bar-track" aria-hidden="true">
                            <div
                              className={`stock-bar-fill ${isLow ? "stock-bar-low" : "stock-bar-ok"}`}
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${isLow ? "badge-rose" : "badge-emerald"}`}>
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Add Stock</h2>
              <p className="card-subtitle">Record incoming ration supplies by item.</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} noValidate className="form-grid">
            <label className="form-field">
              <span className="form-label">Item</span>
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="form-select"
              >
                {ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {item} ({ITEM_UNITS[item]})
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Quantity</span>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="50"
                className="form-input"
              />
            </label>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Add Stock
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
