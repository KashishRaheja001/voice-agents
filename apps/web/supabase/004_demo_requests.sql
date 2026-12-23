-- Marketing "Book a demo" requests + admin access. Run in the Supabase SQL editor.
-- RLS is on with no policies: only the server (service-role key) can read or write.
create table if not exists demo_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null,
  phone text not null,
  email text not null,
  monthly_leads text,
  use_case text,
  message text,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Pilot', 'Won', 'Lost')),
  created_at timestamptz not null default now()
);
create index if not exists demo_requests_created_idx on demo_requests (created_at desc);
alter table demo_requests enable row level security;
alter table demo_requests add column if not exists use_case text;
