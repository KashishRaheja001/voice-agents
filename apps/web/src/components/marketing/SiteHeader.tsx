import Link from "next/link";
import { AGENCY } from "@/lib/brand";

const NAV = [
  { href: "#how", label: "How it works" },
  { href: "#dashboard", label: "Dashboard" },
  { href: "#solutions", label: "Solutions" },
  { href: "#packages", label: "Packages" },
  { href: "#faq", label: "FAQ" },
];

export default function SiteHeader({ ctaLabel }: { ctaLabel: string }) {
  return (
    <header className="cx-dark sticky top-0 z-50 border-b border-paper/10 bg-ink/85 text-paper backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[88rem] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="cx-display text-[1.65rem] leading-none">{AGENCY.name}</span>
          <span className="cx-label border-l border-paper/30 pl-3 text-paper/70">{AGENCY.division}</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="cx-label hidden text-paper/70 transition-colors hover:text-paper xl:block">
              {n.label}
            </a>
          ))}
          <Link href="/login" className="cx-label text-paper/70 transition-colors hover:text-paper">
            Log in
          </Link>
          <a
            href="#try"
            className="cx-label rounded-full bg-paper px-4 py-2 font-medium text-ink transition-opacity hover:opacity-85"
          >
            {ctaLabel}
          </a>
        </nav>
      </div>
    </header>
  );
}
