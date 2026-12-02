-- Grant table privileges to the PostgREST API roles.
-- Tables created via raw SQL don't always inherit Supabase's default grants, so
-- we grant explicitly. RLS policies (see 0001) still decide WHICH rows each role
-- may read/write; these grants just give the roles access to the tables at all.

grant usage on schema public to anon, authenticated;

-- Authenticated users operate on their own cards (RLS enforces ownership).
grant select, insert, update, delete on public.cards to authenticated;

-- Anonymous visitors can read published cards (RLS limits this to status='published').
grant select on public.cards to anon;

-- Profiles: users read/update their own row. Inserts are done by the signup
-- trigger (security definer), so no insert grant is needed here.
grant select, update on public.profiles to authenticated;
