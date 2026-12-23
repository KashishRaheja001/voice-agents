"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const STATUSES = ["New", "Contacted", "Pilot", "Won", "Lost"];
const UUID = /^[0-9a-f-]{36}$/i;

export async function updateDemoStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!UUID.test(id) || !STATUSES.includes(status)) return;
  await createAdminClient().from("demo_requests").update({ status }).eq("id", id);
  revalidatePath("/admin/demos");
  revalidatePath("/admin");
}

// Empty value clears the override so the MONTHLY_MINUTES_LIMIT env default applies.
export async function setOrgMinutesLimit(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const raw = String(formData.get("limit") ?? "").trim();
  if (!UUID.test(id)) return;
  let value: number | null = null;
  if (raw !== "") {
    value = Number.parseInt(raw, 10);
    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) return;
  }
  await createAdminClient().from("organizations").update({ monthly_minutes_limit: value }).eq("id", id);
  revalidatePath("/admin/orgs");
}
