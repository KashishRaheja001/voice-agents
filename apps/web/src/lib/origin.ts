import "server-only";
import { headers } from "next/headers";

// Public origin of the site, used for links in auth emails. Prefers NEXT_PUBLIC_SITE_URL,
// otherwise derives it from the incoming request (works on Vercel and locally).
export async function getOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
