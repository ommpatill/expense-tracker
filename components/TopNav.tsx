"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/expenses", label: "Expenses" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

const TopNav = () => {
  const pathname = usePathname();

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="app-brand">
          <div className="app-logo">
            <span className="app-logo-dot" />
          </div>
          <div className="app-brand-text">
            <div className="app-brand-title">Expense Tracker</div>
            {/* Subtitle removed as requested */}
          </div>
        </div>

        <nav className="app-nav">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "app-nav-link" +
                  (isActive ? " app-nav-link--active" : "")
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default TopNav;
