import "server-only";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Admins are listed by email in the ADMIN_EMAILS env var (comma separated).
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined) {
  return !!email && adminEmails().includes(email.toLowerCase());
}

// Call at the top of every admin page and admin server action. Non-admins get a 404
// so the area is not discoverable.
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  // Require a confirmed email so nobody can claim an admin address by signing up with it.
  if (!isAdminEmail(user.email) || !user.email_confirmed_at) notFound();
  return { user };
}
