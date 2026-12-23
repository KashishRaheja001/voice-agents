import { format } from "date-fns";
import { createAdminClient } from "@/lib/supabase/admin";
import { removeMember, revokeInvite } from "@/app/actions/teamActions";
import InviteForm from "./InviteForm";

export default async function TeamSection({ orgId, isOwner, currentUserId }: Readonly<{ orgId: string; isOwner: boolean; currentUserId: string }>) {
  const admin = createAdminClient();
  const [{ data: members }, { data: invites }] = await Promise.all([
    admin.from("org_members").select("user_id, role, created_at").eq("org_id", orgId).order("created_at"),
    isOwner
      ? admin.from("team_invites").select("id, email, expires_at").eq("org_id", orgId).is("accepted_at", null).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as { id: string; email: string; expires_at: string }[] }),
  ]);

  const people = await Promise.all(
    (members ?? []).map(async (m) => {
      const { data } = await admin.auth.admin.getUserById(m.user_id);
      return { ...m, email: data.user?.email ?? "Unknown user" };
    })
  );

  return (
    <section className="bg-surface border border-border/50 rounded-2xl p-8 shadow-sm space-y-6">
      <div>
        <h2 className="text-2xl font-serif tracking-tight">Team</h2>
        <p className="text-sm text-on-surface-muted mt-1">People who can see this workspace&apos;s leads and calls.</p>
      </div>

      <ul className="divide-y divide-border/40 border border-border/50 rounded-xl overflow-hidden text-sm">
        {people.map((p) => (
          <li key={p.user_id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="font-semibold">{p.email}{p.user_id === currentUserId && <span className="ml-2 text-xs text-on-surface-muted">(you)</span>}</p>
              <p className="text-xs text-on-surface-muted capitalize">{p.role}</p>
            </div>
            {isOwner && p.role === "member" && (
              <form action={removeMember}>
                <input type="hidden" name="user_id" value={p.user_id} />
                <button type="submit" className="text-xs font-semibold text-red-700 hover:underline">Remove</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      {isOwner && (
        <>
          {(invites ?? []).length > 0 && (
            <div>
              <p className="text-sm font-semibold mb-2">Pending invites</p>
              <ul className="divide-y divide-border/40 border border-border/50 rounded-xl overflow-hidden text-sm">
                {(invites ?? []).map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <span>{i.email} <span className="text-xs text-on-surface-muted">expires {format(new Date(i.expires_at), "dd MMM")}</span></span>
                    <form action={revokeInvite}>
                      <input type="hidden" name="id" value={i.id} />
                      <button type="submit" className="text-xs font-semibold text-red-700 hover:underline">Revoke</button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <InviteForm />
        </>
      )}
    </section>
  );
}
