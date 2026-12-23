"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

const STATUSES = new Set(["New", "Contacted", "Pilot", "Won", "Lost"]);
const text = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};
const UUID = /^[0-9a-f-]{36}$/i;

export async function updateDemoStatus(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!UUID.test(id) || !STATUSES.has(status)) return;
  await createAdminClient().from("demo_requests").update({ status }).eq("id", id);
  revalidatePath("/admin/demos");
  revalidatePath("/admin");
}

// Empty value clears the override so the MONTHLY_MINUTES_LIMIT env default applies.
export async function setOrgMinutesLimit(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const raw = text(formData, "limit").trim();
  if (!UUID.test(id)) return;
  let value: number | null = null;
  if (raw !== "") {
    value = Number.parseInt(raw, 10);
    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) return;
  }
  await createAdminClient().from("organizations").update({ monthly_minutes_limit: value }).eq("id", id);
  revalidatePath("/admin/orgs");
}
