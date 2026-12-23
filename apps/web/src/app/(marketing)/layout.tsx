import Link from "next/link";
import { BRAND } from "@/lib/brand";
import MarketingNav from "@/components/marketing/MarketingNav";

export default function MarketingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex flex-col min-h-screen">
      <MarketingNav name={BRAND.name} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border/50 bg-surface">
        <div className="max-w-6xl mx-auto px-6 py-10 grid gap-8 sm:grid-cols-3 text-sm text-on-surface-muted">
          <div>
            <p className="font-serif text-xl text-on-surface mb-2">{BRAND.name}</p>
            <p>{BRAND.tagline}</p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2">
            <Link href="/agents" className="hover:text-primary">Agents</Link>
            <Link href="/services" className="hover:text-primary">Services</Link>
            <Link href="/solutions" className="hover:text-primary">Solutions</Link>
            <Link href="/real-estate" className="hover:text-primary">Real estate</Link>
            <Link href="/demo" className="hover:text-primary">Live demo</Link>
            <Link href="/platform" className="hover:text-primary">Dashboard</Link>
            <Link href="/pricing" className="hover:text-primary">Pricing</Link>
            <Link href="/about" className="hover:text-primary">About</Link>
            <Link href="/faq" className="hover:text-primary">FAQ</Link>
            <Link href="/contact" className="hover:text-primary">Contact</Link>
            <Link href="/login" className="hover:text-primary">Log in</Link>
          </nav>
          <div className="flex flex-col gap-2">
            <a href={`mailto:${BRAND.supportEmail}`} className="hover:text-primary">{BRAND.supportEmail}</a>
            <Link href="/privacy" className="hover:text-primary">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary">Terms of Service</Link>
            <span>&copy; {new Date().getFullYear()} {BRAND.name}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
