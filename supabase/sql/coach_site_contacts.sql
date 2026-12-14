-- Coach site contact form storage. Mirrors public.personal_site_contacts (insert-only for anon).
create table if not exists public.coach_site_contacts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and email ~* '^[^@s]+@[^@s]+.[^@s]+$'),
  phone text check (phone is null or char_length(phone) <= 40),
  service text check (service is null or char_length(service) <= 120),
  message text not null check (char_length(message) between 1 and 5000),
  source text not null default 'coachsalimheyaime.com' check (char_length(source) <= 100),
  user_agent text check (user_agent is null or char_length(user_agent) <= 400)
);
alter table public.coach_site_contacts enable row level security;
revoke all on public.coach_site_contacts from anon, authenticated;
grant insert (name, email, phone, service, message, source, user_agent) on public.coach_site_contacts to anon;
drop policy if exists "anon insert only" on public.coach_site_contacts;
create policy "anon insert only" on public.coach_site_contacts for insert to anon with check (true);
