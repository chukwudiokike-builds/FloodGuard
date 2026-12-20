create type public.app_role as enum ('user', 'authority', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 80),
  organization text check (char_length(organization) <= 120),
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- True when the signed-in caller is an authority or an admin.
create or replace function public.is_authority()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('authority', 'admin')
  )
$$;
revoke execute on function public.is_authority() from public, anon;
grant execute on function public.is_authority() to authenticated, service_role;

create policy "Read own roles" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Read own profile, authorities read all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_authority()));
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Every new account gets a profile and the resident role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 80)
  )
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references public.profiles(id) on delete cascade,
  area text not null check (char_length(area) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  photo_path text,
  sample_photo text,
  status text not null default 'Pending' check (status in ('Pending', 'Verified', 'Cleared')),
  assigned_team text check (char_length(assigned_team) <= 80),
  cleared_at timestamptz,
  created_at timestamptz not null default now()
);
create index reports_user_created_idx on public.reports (user_id, created_at desc);
create index reports_status_idx on public.reports (status);
create index reports_created_idx on public.reports (created_at desc);
grant select on public.reports to authenticated;
grant insert (area, description, photo_path) on public.reports to authenticated;
grant update (status, assigned_team) on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;

create policy "Read own reports, authorities read all" on public.reports
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_authority()));
create policy "Residents create their own reports" on public.reports
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and photo_path is not null
    and photo_path like (select auth.uid())::text || '/%'
  );
create policy "Only authorities update reports" on public.reports
  for update to authenticated
  using ((select public.is_authority()))
  with check ((select public.is_authority()));

create or replace function public.set_report_cleared_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'Cleared' and old.status is distinct from 'Cleared' then
    new.cleared_at := now();
  elsif new.status <> 'Cleared' then
    new.cleared_at := null;
  end if;
  return new;
end;
$$;
create trigger reports_set_cleared_at
  before update on public.reports
  for each row execute function public.set_report_cleared_at();

create table public.watched_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  area text not null check (char_length(area) between 1 and 60),
  alert_on boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, area)
);
grant select, insert, update, delete on public.watched_areas to authenticated;
grant all on public.watched_areas to service_role;
alter table public.watched_areas enable row level security;
create policy "Read own watched areas" on public.watched_areas
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own watched areas" on public.watched_areas
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Update own watched areas" on public.watched_areas
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Remove own watched areas" on public.watched_areas
  for delete to authenticated using (user_id = (select auth.uid()));

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  area text not null check (char_length(area) between 1 and 60),
  message text not null check (char_length(message) between 1 and 300),
  sent_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index alerts_area_created_idx on public.alerts (area, created_at desc);
create index alerts_sent_by_idx on public.alerts (sent_by);
grant select on public.alerts to authenticated;
grant insert (area, message) on public.alerts to authenticated;
grant all on public.alerts to service_role;
alter table public.alerts enable row level security;
create policy "Authorities read all alerts, residents read watched areas" on public.alerts
  for select to authenticated
  using (
    (select public.is_authority())
    or area in (
      select w.area from public.watched_areas w
      where w.user_id = (select auth.uid()) and w.alert_on
    )
  );
create policy "Only authorities send alerts" on public.alerts
  for insert to authenticated
  with check ((select public.is_authority()) and sent_by = (select auth.uid()));

create policy "Residents upload own drainage photos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'drain-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Owner and authorities view drainage photos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'drain-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select public.is_authority())
    )
  );

insert into public.reports (user_id, area, description, sample_photo, status, cleared_at) values
  (null, 'Goldie Street', 'Sample report', 'goldie', 'Cleared', now()),
  (null, '8 Miles', 'Sample report', '8-miles', 'Verified', null),
  (null, 'Marian Road', 'Sample report', 'marian-road', 'Pending', null),
  (null, 'Atimbo Road', 'Sample report', 'atimbo', 'Pending', null),
  (null, 'Watt Market', 'Sample report', 'watt-market', 'Pending', null);