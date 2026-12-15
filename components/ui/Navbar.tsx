import Link from "next/link";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Report" },
];

type NavbarProps = {
  activeHref: "/" | "/families" | "/stock" | "/distribution" | "/report";
};

export function Navbar({ activeHref }: NavbarProps) {
  return (
    <header className="top-navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand-badge">
          <span className="brand-mark" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
              <path d="M3 7l9 5 9-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-title">Ration Desk</span>
            <span className="brand-subtitle">Karachi Welfare Operations</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="nav-links">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${item.href === activeHref ? " nav-link-active" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
