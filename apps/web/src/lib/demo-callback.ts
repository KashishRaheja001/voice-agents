import { createAdminClient } from "@/lib/supabase/admin";

// The public home page shows the "get a call from our AI" form only when the agency's own
// workspace has the callback form switched on. Until then visitors see plain contact
// options, so the page never promises a call we cannot make.
export async function getDemoCallback(): Promise<{ slug: string; orgName: string } | null> {
  const slug = String(process.env.DEMO_CALLBACK_SLUG ?? "").trim().toLowerCase();
  if (!slug) return null;
  try {
    const { data: org } = await createAdminClient()
      .from("organizations")
      .select("name, kind, callback_enabled")
      .eq("callback_slug", slug)
      .maybeSingle();
    if (!org || !org.callback_enabled || org.kind !== "agency") return null;
    return { slug, orgName: org.name };
  } catch {
    return null;
  }
}
