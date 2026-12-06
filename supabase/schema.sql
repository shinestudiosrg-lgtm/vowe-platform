-- Vowé initial schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  preview_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price integer not null default 0 check (price >= 0),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  template_id uuid references public.templates(id) on delete set null,
  slug text unique not null,
  title text,
  groom_name text,
  bride_name text,
  event_date date,
  venue_name text,
  venue_address text,
  maps_url text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null,
  personal_token text unique default encode(gen_random_bytes(12),'hex'),
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  guest_name text not null,
  attendance text not null check (attendance in ('attending','not_attending','undecided')),
  guest_count integer not null default 1 check (guest_count > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid references public.packages(id) on delete set null,
  status text not null default 'free' check (status in ('free','pending','active','expired','cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  amount integer not null check (amount >= 0),
  provider text,
  provider_reference text,
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  file_url text not null,
  media_type text not null default 'image',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Create profile automatically when a new auth user registers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.packages enable row level security;
alter table public.invitations enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.wishes enable row level security;
alter table public.subscriptions enable row level security;
alter table public.transactions enable row level security;
alter table public.media enable row level security;
alter table public.admin_logs enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "profile read own or admin" on public.profiles
for select using (id = auth.uid() or public.is_admin());
-- Profile role changes are intentionally admin-only. Users cannot promote themselves.
create policy "profile admin manage" on public.profiles
for all using (public.is_admin()) with check (public.is_admin());

create policy "templates public read active" on public.templates
for select using (is_active = true or public.is_admin());
create policy "templates admin manage" on public.templates
for all using (public.is_admin()) with check (public.is_admin());

create policy "packages public read active" on public.packages
for select using (is_active = true or public.is_admin());
create policy "packages admin manage" on public.packages
for all using (public.is_admin()) with check (public.is_admin());

create policy "invitation owner or admin read" on public.invitations
for select using (user_id = auth.uid() or public.is_admin() or status = 'published');
create policy "invitation owner insert" on public.invitations
for insert with check (user_id = auth.uid());
create policy "invitation owner update" on public.invitations
for update using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy "invitation owner delete" on public.invitations
for delete using (user_id = auth.uid() or public.is_admin());

create policy "guest owner or admin manage" on public.guests
for all using (
  exists(select 1 from public.invitations i where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin()))
) with check (
  exists(select 1 from public.invitations i where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin()))
);

create policy "rsvp public insert" on public.rsvps
for insert with check (exists(select 1 from public.invitations i where i.id = invitation_id and i.status = 'published'));
create policy "rsvp owner or admin read" on public.rsvps
for select using (exists(select 1 from public.invitations i where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())));

create policy "wishes public insert" on public.wishes
for insert with check (exists(select 1 from public.invitations i where i.id = invitation_id and i.status = 'published'));
create policy "wishes public read" on public.wishes
for select using (exists(select 1 from public.invitations i where i.id = invitation_id and i.status = 'published'));

create policy "subscription owner or admin read" on public.subscriptions
for select using (user_id = auth.uid() or public.is_admin());
create policy "subscription admin manage" on public.subscriptions
for all using (public.is_admin()) with check (public.is_admin());

create policy "transaction owner or admin read" on public.transactions
for select using (user_id = auth.uid() or public.is_admin());
create policy "transaction admin manage" on public.transactions
for all using (public.is_admin()) with check (public.is_admin());

create policy "media public read published" on public.media
for select using (exists(select 1 from public.invitations i where i.id = invitation_id and (i.status = 'published' or i.user_id = auth.uid() or public.is_admin())));
create policy "media owner manage" on public.media
for all using (exists(select 1 from public.invitations i where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())))
with check (exists(select 1 from public.invitations i where i.id = invitation_id and (i.user_id = auth.uid() or public.is_admin())));

create policy "admin logs admin only" on public.admin_logs
for all using (public.is_admin()) with check (public.is_admin());

-- Starter packages and sample templates
insert into public.packages (name, price, features) values
('Gratis',0,'["Template pilihan","Detail acara","RSVP dasar"]'::jsonb),
('Premium',99000,'["Semua tema","Galeri foto","Tanpa watermark","Fitur premium"]'::jsonb)
on conflict do nothing;

insert into public.templates (name,slug,description) values
('The Heirloom','the-heirloom','Classic elegance'),
('Golden Hour','golden-hour','Warm romance'),
('Quiet Garden','quiet-garden','Botanical minimalism')
on conflict (slug) do nothing;
