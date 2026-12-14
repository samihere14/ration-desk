import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

export default function Home() {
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
              color: item.href === "/" ? "#111827" : "#4b5563",
              fontWeight: item.href === "/" ? 700 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <h1>Ration Desk</h1>
      <p>Monthly ration distribution desk for families in Karachi.</p>
      <p>
        <Link href="/families">Go to Families registration</Link>
      </p>
    </main>
  );
}
