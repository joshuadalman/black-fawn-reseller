-- =============================================================================
-- Black Fawn Reseller Accounting — Supabase PostgreSQL Schema + RLS
-- Live Sync across iPhone, iPad, and Mac with Shared Workspace Support
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. WORKSPACES, MEMBERS & INVITES
create table if not exists public.reseller_workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Black Fawn Trading',
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.reseller_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table if not exists public.reseller_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  invited_email text not null,
  invited_by uuid not null references auth.users(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_reseller_invites_email on public.reseller_invites (lower(invited_email));

-- Helper RLS functions
create or replace function public.is_reseller_member(wid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.reseller_members
    where workspace_id = wid and user_id = auth.uid()
  );
$$;

create or replace function public.is_reseller_owner(wid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.reseller_members
    where workspace_id = wid and user_id = auth.uid() and role = 'owner'
  );
$$;

-- Bootstrap / Auto-Accept Invite RPC
create or replace function public.bootstrap_reseller_workspace(p_display_name text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce((select email from auth.users where id = auth.uid()), ''));
  v_member record;
  v_invite record;
  v_wid uuid;
  v_name text := nullif(trim(p_display_name), '');
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if v_name is null then
    v_name := split_part(v_email, '@', 1);
  end if;

  for v_invite in
    select * from public.reseller_invites
    where lower(invited_email) = v_email and accepted_at is null
    order by created_at desc
  loop
    insert into public.reseller_members (workspace_id, user_id, email, display_name, role)
    values (v_invite.workspace_id, v_uid, v_email, v_name, 'member')
    on conflict (workspace_id, user_id) do update set email = excluded.email;

    update public.reseller_invites set accepted_at = now() where id = v_invite.id;
  end loop;

  select m.*, w.name as workspace_name
    into v_member
    from public.reseller_members m
    join public.reseller_workspaces w on w.id = m.workspace_id
    where m.user_id = v_uid
    order by (m.role = 'owner') desc, m.created_at asc
    limit 1;

  if found then
    return jsonb_build_object(
      'workspace_id', v_member.workspace_id,
      'workspace_name', v_member.workspace_name,
      'role', v_member.role,
      'display_name', v_member.display_name,
      'email', v_member.email
    );
  end if;

  insert into public.reseller_workspaces (name, owner_id)
  values ('Black Fawn Trading', v_uid)
  returning id into v_wid;

  insert into public.reseller_members (workspace_id, user_id, email, display_name, role)
  values (v_wid, v_uid, v_email, v_name, 'owner');

  return jsonb_build_object(
    'workspace_id', v_wid,
    'workspace_name', 'Black Fawn Trading',
    'role', 'owner',
    'display_name', v_name,
    'email', v_email
  );
end;
$$;

-- 2. RESELLER DATA TABLES
create table if not exists public.reseller_settings (
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  key text not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, key)
);

create table if not exists public.items (
  id text primary key,
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  name text not null,
  photo_path text default '',
  category text default 'Vintage & Apparel',
  buy_cost double precision not null default 0,
  prep_cost double precision not null default 0,
  weight_oz double precision not null default 0,
  shipping_tier text default '',
  shipping_cost double precision not null default 0,
  buyer_paid_shipping boolean not null default true,
  platform text not null default 'ebay',
  fee_rate double precision not null default 0,
  fee_dollars double precision not null default 0,
  status text not null default 'in_stock',
  sold_price double precision not null default 0,
  refund_amount double precision not null default 0,
  purchase_date text default '',
  sale_date text default '',
  sale_month text default '',
  season_note text default '',
  lot_name text default '',
  storage_location text default '',
  receipt_path text default '',
  sku_id text default '',
  list_price double precision not null default 0,
  cross_listed text default '',
  size_spec text default '',
  photos_status text default 'Y',
  ship_date text default '',
  tracking_num text default '',
  arrival_date text default '',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_items_ws on public.items (workspace_id);

create table if not exists public.supplies (
  id text primary key,
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  date text not null,
  description text not null,
  category text not null default 'Shipping Supplies',
  vendor text default '',
  amount double precision not null default 0,
  receipt_path text default '',
  order_number text default '',
  is_one_time boolean not null default false,
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_supplies_ws on public.supplies (workspace_id);

create table if not exists public.utilities (
  id text primary key,
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  month text not null,
  bill_type text not null,
  provider text default '',
  total_bill double precision not null default 0,
  business_pct double precision not null default 0,
  deductible_amount double precision not null default 0,
  receipt_path text default '',
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_utilities_ws on public.utilities (workspace_id);

create table if not exists public.mileage (
  id text primary key,
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  date text not null,
  destination text not null,
  purpose text default 'Thrift Sourcing',
  round_trip boolean not null default false,
  miles double precision not null default 0,
  rate_per_mile double precision not null default 0.70,
  deduction_amount double precision not null default 0,
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_mileage_ws on public.mileage (workspace_id);

create table if not exists public.receipts (
  id text primary key,
  workspace_id uuid not null references public.reseller_workspaces(id) on delete cascade,
  date text not null,
  store text not null,
  receipt_type text not null default 'goodwill',
  amount double precision not null default 0,
  receipt_path text default '',
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_receipts_ws on public.receipts (workspace_id);

-- 3. ROW-LEVEL SECURITY (RLS)
alter table public.reseller_workspaces enable row level security;
alter table public.reseller_members enable row level security;
alter table public.reseller_invites enable row level security;
alter table public.reseller_settings enable row level security;
alter table public.items enable row level security;
alter table public.supplies enable row level security;
alter table public.utilities enable row level security;
alter table public.mileage enable row level security;
alter table public.receipts enable row level security;

create policy "ws_select" on public.reseller_workspaces for select using (public.is_reseller_member(id));
create policy "ws_update" on public.reseller_workspaces for update using (public.is_reseller_owner(id));
create policy "rmem_select" on public.reseller_members for select using (public.is_reseller_member(workspace_id));
create policy "rmem_owner" on public.reseller_members for all using (public.is_reseller_owner(workspace_id)) with check (public.is_reseller_owner(workspace_id));
create policy "rinv_owner" on public.reseller_invites for all using (public.is_reseller_owner(workspace_id)) with check (public.is_reseller_owner(workspace_id));

create policy "rset_all" on public.reseller_settings for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));
create policy "items_all" on public.items for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));
create policy "supplies_all" on public.supplies for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));
create policy "utilities_all" on public.utilities for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));
create policy "mileage_all" on public.mileage for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));
create policy "receipts_all" on public.receipts for all using (public.is_reseller_member(workspace_id)) with check (public.is_reseller_member(workspace_id));

-- Private Storage Bucket for Item Photos & Receipts
insert into storage.buckets (id, name, public)
values ('reseller-uploads', 'reseller-uploads', false)
on conflict (id) do nothing;

create policy "reseller_uploads_member" on storage.objects
  for all
  using (bucket_id = 'reseller-uploads' and public.is_reseller_member((storage.foldername(name))[1]::uuid))
  with check (bucket_id = 'reseller-uploads' and public.is_reseller_member((storage.foldername(name))[1]::uuid));
