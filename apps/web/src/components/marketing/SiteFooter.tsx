import Link from "next/link";
import { AGENCY, BRAND } from "@/lib/brand";
import { contactLinks } from "@/lib/contact";

export default function SiteFooter() {
  const { email } = contactLinks();
  return (
    <footer className="cx-dark border-t border-paper/10 bg-ink text-paper">
      <div className="mx-auto flex max-w-[88rem] flex-col gap-8 px-5 py-12 sm:flex-row sm:items-start sm:justify-between sm:px-8">
        <div>
          <p className="flex items-baseline gap-3">
            <span className="cx-display text-3xl leading-none">{AGENCY.name}</span>
            <span className="cx-label border-l border-paper/30 pl-3 text-paper/70">{AGENCY.division}</span>
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/65">{AGENCY.tagline}.</p>
        </div>
        <ul className="cx-label space-y-3 text-paper/70">
          {email && (
            <li>
              <a href={`mailto:${email}`} className="transition-colors hover:text-paper">{email}</a>
            </li>
          )}
          <li>
            <Link href="/real-estate" className="transition-colors hover:text-paper">{BRAND.name}, real estate</Link>
          </li>
          <li>
            <Link href="/login" className="transition-colors hover:text-paper">Client log in</Link>
          </li>
          <li>
            <a href="https://121labs.in" className="transition-colors hover:text-paper" rel="noopener">121labs.in</a>
          </li>
        </ul>
      </div>
      <div className="border-t border-paper/10">
        <p className="cx-label mx-auto max-w-[88rem] px-5 py-5 text-paper/50 sm:px-8">
          &copy; {new Date().getFullYear()} {AGENCY.name}. Example names, numbers and figures on this page are made up.
        </p>
      </div>
    </footer>
  );
}
