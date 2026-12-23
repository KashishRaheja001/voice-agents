"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/agents", label: "Agents" },
  { href: "/services", label: "Services" },
  { href: "/solutions", label: "Solutions" },
  { href: "/demo", label: "Live demo" },
  { href: "/pricing", label: "Pricing" },
];

export default function MarketingNav({ name }: Readonly<{ name: string }>) {
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-border/50 bg-surface/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="font-serif text-2xl tracking-tighter text-on-surface">{name}</Link>
        <nav aria-label="Main" className="hidden md:flex items-center gap-7 text-sm font-medium">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-primary transition-colors">{l.label}</Link>
          ))}
          <Link href="/login" className="hover:text-primary transition-colors">Log in</Link>
          <Link href="/contact" className="bg-primary text-white px-5 py-2.5 rounded-full font-bold shadow-sm hover:opacity-90 transition-opacity">
            Talk to us
          </Link>
        </nav>
        <button
          type="button"
          className="md:hidden p-2 -mr-2"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="md:hidden border-t border-border/50 bg-surface px-6 py-4 flex flex-col gap-4 text-base font-medium">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          <Link href="/login" onClick={() => setOpen(false)}>Log in</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="bg-primary text-white text-center px-5 py-3 rounded-full font-bold">
            Talk to us
          </Link>
        </nav>
      )}
    </header>
  );
}
