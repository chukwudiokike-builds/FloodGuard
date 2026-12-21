create table public.authority_invites (
  email text primary key check (email = lower(email)),
  organization text check (char_length(organization) <= 120),
  created_at timestamptz not null default now()
);
grant all on public.authority_invites to service_role;
alter table public.authority_invites enable row level security;
comment on table public.authority_invites is 'Emails the owner approved as authorities. No policies on purpose: not readable through the API.';

-- An approved email gets the authority role only once that email is confirmed.
create or replace function public.grant_invited_authority()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  invite public.authority_invites;
begin
  if new.email_confirmed_at is null or new.email is null then
    return new;
  end if;
  select * into invite from public.authority_invites where email = lower(new.email);
  if not found then
    return new;
  end if;
  insert into public.user_roles (user_id, role)
  values (new.id, 'authority')
  on conflict (user_id, role) do nothing;
  if invite.organization is not null then
    update public.profiles set organization = invite.organization
    where id = new.id and organization is null;
  end if;
  return new;
end;
$$;
revoke execute on function public.grant_invited_authority() from public, anon, authenticated;

create trigger on_auth_user_invited
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.grant_invited_authority();

insert into public.authority_invites (email) values ('okikesamueljoshua@gmail.com');