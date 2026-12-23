-- Team invites: an owner invites a colleague by email and shares a one-time link.
-- Server-only table: RLS on with no policies, accessed with the service-role key.
create table if not exists team_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  email text not null,
  token text not null unique,
  role text not null default 'member' check (role in ('member')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz
);
create index if not exists team_invites_org_idx on team_invites (org_id);
alter table team_invites enable row level security;
