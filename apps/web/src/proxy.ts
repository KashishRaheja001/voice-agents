import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only run on pages that need a session. Public marketing pages never touch Supabase,
// so the site stays up even if the auth service or its env vars are misconfigured.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/leads/:path*",
    "/properties/:path*",
    "/settings/:path*",
    "/visits/:path*",
    "/admin/:path*",
    "/reset-password",
    "/login",
    "/signup",
  ],
};
