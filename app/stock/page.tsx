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
                className={`nav-link${item.href === "/stock" ? " nav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="page-container">
        <div className="page-header">
          <h1 className="page-title">Stock</h1>
          <p className="page-subtitle">
            Monitor staple inventory levels and restock items before they run low.
          </p>
        </div>

        {lowItems.length > 0 && (
          <div role="alert" className="alert alert-warning">
            <strong>Low stock warning:</strong> {lowItems.join(", ")}
          </div>
        )}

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
              <h2 className="card-title">Current Stock</h2>
              <p className="card-subtitle">Items at or below 20 units are flagged as Low</p>
            </div>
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
                  return (
                    <tr key={item}>
                      <td style={{ textTransform: "capitalize", fontWeight: 500 }}>{item}</td>
                      <td>{ITEM_UNITS[item]}</td>
                      <td className="mono-text">{stock[item]}</td>
                      <td>
                        <span className={`badge ${isLow ? "badge-amber" : "badge-green"}`}>
                          {isLow ? "Low" : "OK"}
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
