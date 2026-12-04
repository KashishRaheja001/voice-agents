"use server";

import { revalidatePath } from "next/cache";
import { requireOrg } from "@/lib/auth";
import { isValidSlug, WORKSPACE_KINDS, type WorkspaceKind } from "@/lib/labels";

export type SettingsState = { error?: string; saved?: boolean } | undefined;

const LANGUAGES = ["hinglish", "hindi", "english"];
const TRIGGER_UUID = /^[0-9a-zA-Z-]{8,64}$/;

export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const { supabase, org, role } = await requireOrg();
  if (role !== "owner") return { error: "Only the workspace owner can change settings." };

  const name = String(formData.get("name") ?? "").trim();
  const agent_name = String(formData.get("agent_name") ?? "").trim();
  const language = String(formData.get("language") ?? "hinglish");
  const trigger = String(formData.get("dograh_trigger_uuid") ?? "").trim();

  if (!name || !agent_name) return { error: "Company name and agent name are required." };
  if (!LANGUAGES.includes(language)) return { error: "Choose a valid language." };
  if (trigger && !TRIGGER_UUID.test(trigger)) return { error: "The agent trigger ID looks invalid." };

  const update: Record<string, unknown> = { name, agent_name, language, dograh_trigger_uuid: trigger || null };

  // Workspace type and callback form fields exist only after migration 004.
  if (org.migrated) {
    const kind = String(formData.get("kind") ?? org.kind) as WorkspaceKind;
    if (!WORKSPACE_KINDS.includes(kind)) return { error: "Choose a valid workspace type." };

    const slug = String(formData.get("callback_slug") ?? "").trim().toLowerCase();
    const enabled = formData.get("callback_enabled") === "on";
    if (slug && !isValidSlug(slug)) {
      return { error: "Form address must be 3-40 letters, digits or hyphens, e.g. my-agency." };
    }
    if (enabled && !slug) return { error: "Set a form address before turning the callback form on." };
    if (enabled && kind !== "agency") return { error: "The callback form is only for agency workspaces." };

    update.kind = kind;
    update.is_demo = formData.get("is_demo") === "on";
    update.callback_slug = slug || null;
    update.callback_enabled = enabled;
  }

  const { error } = await supabase.from("organizations").update(update).eq("id", org.id);
  if (error) {
    if (error.code === "23505") return { error: "That form address is already taken. Try another." };
    console.error("settings: update failed", error);
    return { error: "Could not save settings." };
  }

  revalidatePath("/real-estate/settings");
  revalidatePath("/", "layout");
  return { saved: true };
}
