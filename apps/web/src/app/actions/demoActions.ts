"use server";

import { revalidatePath } from "next/cache";
import { requireOrg } from "@/lib/auth";
import { DEMO_CONSENT_SOURCE, DEMO_LEADS, DEMO_PROPERTIES } from "@/lib/demo-data";

// Resets a demo workspace to its sample data and removes everything a visitor added,
// including their phone number and call history. Only runs for owners of a workspace
// flagged is_demo, so it can never wipe a real customer's data.
export async function resetDemo(): Promise<{ success?: true; error?: string }> {
  const { supabase, org, role } = await requireOrg();
  if (role !== "owner") return { error: "Only the workspace owner can reset the demo." };
  if (!org.is_demo || org.kind !== "real_estate") {
    return { error: "Reset is only available in a real estate demo workspace." };
  }

  // Calls are removed with their leads (on delete cascade).
  const delLeads = await supabase.from("leads").delete().eq("org_id", org.id);
  if (delLeads.error) {
    console.error("demo reset: leads delete failed", delLeads.error);
    return { error: "Could not clear the leads." };
  }
  const delProps = await supabase.from("properties").delete().eq("org_id", org.id);
  if (delProps.error) {
    console.error("demo reset: properties delete failed", delProps.error);
    return { error: "Could not clear the properties." };
  }

  const props = await supabase.from("properties").insert(DEMO_PROPERTIES.map((p) => ({ ...p, org_id: org.id })));
  if (props.error) {
    console.error("demo reset: properties insert failed", props.error);
    return { error: "Could not load the sample properties." };
  }
  const leads = await supabase
    .from("leads")
    .insert(DEMO_LEADS.map((l) => ({ ...l, org_id: org.id, consent_source: DEMO_CONSENT_SOURCE })));
  if (leads.error) {
    console.error("demo reset: leads insert failed", leads.error);
    return { error: "Could not load the sample leads." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}
