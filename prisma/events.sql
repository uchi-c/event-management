create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  date date not null,
  time text not null,
  location text not null,
  category text not null,
  capacity integer not null check (capacity > 0),
  registered integer not null default 0 check (registered >= 0),
  image text not null default 'tech-conference',
  organizer text not null,
  status text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'completed', 'cancelled')),
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (registered <= capacity)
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

drop trigger if exists events_set_updated_at on public.events;

create trigger events_set_updated_at
before update on public.events
for each row
execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "Public can read events" on public.events;
drop policy if exists "Public can create events" on public.events;
drop policy if exists "Public can update events" on public.events;
drop policy if exists "Public can delete events" on public.events;

create policy "Public can read events"
on public.events
for select
to public
using (true);

create policy "Public can create events"
on public.events
for insert
to public
with check (true);

create policy "Public can update events"
on public.events
for update
to public
using (true)
with check (true);

create policy "Public can delete events"
on public.events
for delete
to public
using (true);

insert into public.events (
  id, title, description, date, time, location, category, capacity, registered, image, organizer, status, tags
) values
  ('00000000-0000-0000-0000-000000000001', 'Annual Tech Symposium 2026', 'Join us for an exciting day of technology talks, workshops, and networking opportunities. Industry leaders will share insights on AI, blockchain, and emerging technologies.', '2026-06-15', '09:00 AM', 'Main Auditorium, Building A', 'Technology', 500, 342, 'tech-conference', 'Computer Science Department', 'upcoming', array['Technology', 'Networking', 'Workshops']),
  ('00000000-0000-0000-0000-000000000002', 'Career Fair 2026', 'Meet with top employers and explore internship and job opportunities. Over 100 companies will be present to discuss career paths and hiring.', '2026-06-10', '10:00 AM', 'University Sports Complex', 'Career', 1000, 856, 'career-fair', 'Career Services Office', 'upcoming', array['Career', 'Networking', 'Recruitment']),
  ('00000000-0000-0000-0000-000000000003', 'Summer Music Festival', 'A celebration of music featuring student bands, orchestral performances, and guest artists. Food trucks and art exhibitions will also be available.', '2026-07-20', '05:00 PM', 'Campus Green', 'Arts & Culture', 2000, 1245, 'music-festival', 'Student Activities Committee', 'upcoming', array['Music', 'Arts', 'Festival']),
  ('00000000-0000-0000-0000-000000000004', 'Research Showcase', 'Students and faculty present their latest research findings across all disciplines. Poster presentations and oral presentations will be featured.', '2026-06-05', '01:00 PM', 'Science Building, Halls 1-3', 'Academic', 300, 178, 'research-poster', 'Graduate Studies Office', 'upcoming', array['Research', 'Academic', 'Science']),
  ('00000000-0000-0000-0000-000000000005', 'Spring Sports Championship', 'Cheer on our university teams as they compete in basketball, volleyball, and track & field championships.', '2026-06-01', '02:00 PM', 'Athletic Stadium', 'Sports', 3000, 2134, 'sports-event', 'Athletics Department', 'ongoing', array['Sports', 'Competition', 'Team Spirit']),
  ('00000000-0000-0000-0000-000000000006', 'Alumni Networking Night', 'Connect with successful alumni and build your professional network. Enjoy dinner and conversations about career paths and opportunities.', '2026-06-08', '06:30 PM', 'University Club, 5th Floor', 'Networking', 150, 142, 'networking-event', 'Alumni Relations', 'upcoming', array['Networking', 'Alumni', 'Professional Development']),
  ('00000000-0000-0000-0000-000000000007', 'Sustainability Workshop Series', 'Learn about sustainable practices, renewable energy, and how to make a positive environmental impact. Hands-on workshops and expert speakers.', '2026-06-12', '03:00 PM', 'Environmental Sciences Lab', 'Workshop', 80, 67, 'sustainability-workshop', 'Environmental Club', 'upcoming', array['Sustainability', 'Environment', 'Workshop']),
  ('00000000-0000-0000-0000-000000000008', 'International Food Festival', 'Experience flavors from around the world prepared by international students. Cultural performances and exhibitions celebrating diversity.', '2026-05-25', '11:00 AM', 'Student Center Plaza', 'Cultural', 800, 654, 'food-festival', 'International Student Association', 'completed', array['Cultural', 'Food', 'International'])
on conflict (id) do nothing;
