import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireAdmin();
  return (
    <>
      <header className="border-b border-border/50 bg-surface sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Link href="/admin" className="font-serif text-xl tracking-tighter">{BRAND.name} <span className="text-primary text-sm font-sans font-bold">ADMIN</span></Link>
            <nav className="flex gap-6 text-sm font-medium whitespace-nowrap">
              <Link href="/admin" className="hover:text-primary">Overview</Link>
              <Link href="/admin/demos" className="hover:text-primary">Demo requests</Link>
              <Link href="/admin/orgs" className="hover:text-primary">Customers</Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:block text-on-surface-muted">{user.email}</span>
            <Link href="/dashboard" className="hover:text-primary font-medium">My workspace</Link>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">{children}</main>
    </>
  );
}
