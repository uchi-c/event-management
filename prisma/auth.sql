create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'admin' check (role in ('admin', 'organizer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create or replace function public.create_profile_for_new_user()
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
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name;

  return new;
end;
$$;

drop trigger if exists create_profile_after_user_insert on auth.users;

create trigger create_profile_after_user_insert
after insert on auth.users
for each row
execute function public.create_profile_for_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Public can create events" on public.events;
drop policy if exists "Public can update events" on public.events;
drop policy if exists "Public can delete events" on public.events;
drop policy if exists "Authenticated users can create events" on public.events;
drop policy if exists "Authenticated users can update events" on public.events;
drop policy if exists "Authenticated users can delete events" on public.events;

create policy "Authenticated users can create events"
on public.events
for insert
to authenticated
with check (true);

create policy "Authenticated users can update events"
on public.events
for update
to authenticated
using (true)
with check (true);

create policy "Authenticated users can delete events"
on public.events
for delete
to authenticated
using (true);

create or replace function public.create_confirmed_auth_user(
  user_email text,
  user_password text,
  user_full_name text default ''
)
returns table (id uuid, email text)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  normalized_email text := lower(trim(user_email));
  new_user_id uuid;
begin
  if normalized_email !~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'Enter a valid email address.';
  end if;

  if length(user_password) < 6 then
    raise exception 'Password must be at least 6 characters.';
  end if;

  select auth.users.id
  into new_user_id
  from auth.users
  where lower(auth.users.email) = normalized_email
    and auth.users.deleted_at is null
  limit 1;

  if new_user_id is not null then
    raise exception 'An account with this email already exists.';
  end if;

  new_user_id := gen_random_uuid();

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  values (
    null,
    new_user_id,
    'authenticated',
    'authenticated',
    normalized_email,
    extensions.crypt(user_password, extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', coalesce(user_full_name, '')),
    now(),
    now()
  );

  insert into auth.identities (
    provider_id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  values (
    normalized_email,
    new_user_id,
    jsonb_build_object(
      'sub', new_user_id::text,
      'email', normalized_email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    now(),
    now(),
    now()
  );

  return query select new_user_id, normalized_email;
end;
$$;

revoke all on function public.create_confirmed_auth_user(text, text, text) from public;
grant execute on function public.create_confirmed_auth_user(text, text, text) to anon, authenticated;
