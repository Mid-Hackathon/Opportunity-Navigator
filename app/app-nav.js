"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import ThemeToggle from "./theme-toggle";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password"];

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile/recommendations", label: "Recommendations" },
  { href: "/profile", label: "Profile" },
  { href: "/progress", label: "Progress" },
];

export default function AppNav() {
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setSignedIn(Boolean(data?.user)))
      .catch(() => setSignedIn(false));
  }, [pathname]);

  const showLinks = signedIn && !AUTH_ROUTES.includes(pathname);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href={signedIn ? "/dashboard" : "/"}
          className="text-sm font-bold tracking-wide text-emerald-700"
        >
          Opportunity Navigator
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {showLinks &&
            LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`hidden rounded-lg px-3 py-1.5 text-sm font-medium transition sm:block ${
                  pathname === link.href
                    ? "bg-emerald-100 text-emerald-800"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}