-- Workspace types, agency lead fields and the public callback form.
-- Run in the Supabase SQL editor AFTER 001-003. Safe to run twice.
--
-- kind:             'real_estate' (site visits) or 'agency' (sales meetings).
-- is_demo:          shows the "Reset demo data" button (the Demo Realty workspace).
-- callback_slug:    public form lives at /callback/<slug>.
-- callback_enabled: the form accepts submissions only while this is true.

alter table organizations add column if not exists kind text not null default 'real_estate';
alter table organizations drop constraint if exists organizations_kind_check;
alter table organizations add constraint organizations_kind_check check (kind in ('real_estate', 'agency'));
alter table organizations add column if not exists is_demo boolean not null default false;
alter table organizations add column if not exists callback_slug text;
alter table organizations add column if not exists callback_enabled boolean not null default false;
create unique index if not exists organizations_callback_slug_key
  on organizations (callback_slug) where callback_slug is not null;

-- Agency leads: what they asked for, where the lead came from.
alter table leads add column if not exists company text;
alter table leads add column if not exists service text;
alter table leads add column if not exists problem text;
alter table leads add column if not exists source text;

-- One row per callback form submission. Used only for rate limiting and abuse review.
-- ip_hash is a salted hash, never the raw address. Row Level Security is on with no
-- policies, so only the server (service role) can read or write it.
create table if not exists callback_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  ip_hash text not null,
  phone text not null,
  outcome text not null default 'accepted',
  created_at timestamptz not null default now()
);
create index if not exists callback_requests_org_ip_idx on callback_requests (org_id, ip_hash, created_at);
create index if not exists callback_requests_org_phone_idx on callback_requests (org_id, phone, created_at);
alter table callback_requests enable row level security;
