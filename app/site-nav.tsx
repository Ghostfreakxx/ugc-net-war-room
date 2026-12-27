"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// One sticky menu on every page, so there is always a way home and between sections.
// Padding respects the iPhone status bar when the app is installed to the home screen.
const LINKS = [
  { href: "/", label: "Mission 250" },
  { href: "/december-2026", label: "December archive" },
  { href: "/final-sprint", label: "🏁 Dec Sprint" },
  { href: "/daily", label: "✅ Daily MCQ" },
  { href: "/twins", label: "⚡ Question Twins" },
  { href: "/real-14-dec", label: "🔥 Real 14 Dec P1" },
  { href: "/setter-mock", label: "📝 Setter's Paper 2" },
  { href: "/setter-paper-1", label: "📝 Setter's Paper 1" },
  { href: "/maths", label: "➗ Maths Shortcuts" },
  { href: "/paper1", label: "🧠 Paper 1" },
  { href: "/paper2", label: "📚 Paper 2" },
  { href: "/chronology", label: "⏳ Chronology" },
  { href: "/jrf-2027", label: "🎯 Dec Predictions" },
  { href: "/question-lab", label: "🔬 Question Lab" },
];

export default function SiteNav() {
  const pathname = usePathname();
  return (
    <nav
      className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex gap-2 overflow-x-auto px-3 py-2 md:px-6 [scrollbar-width:none]">
        {LINKS.map((link) => {
          const active = link.href === "/" ? (pathname === "/" || pathname === "/june-2027") : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-fuchsia-600 text-white"
                  : "bg-slate-800/70 text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
