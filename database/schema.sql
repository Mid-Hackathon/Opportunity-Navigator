-- =====================================================================
-- Opportunity Navigator - database schema (Supabase / Postgres)
-- Paste into Supabase > SQL Editor > New query > Run
-- Passwords, Google login, password reset and JWT sessions are handled
-- by Supabase Auth (the built-in auth.users table). We only add our own
-- tables on top of it.
-- =====================================================================

-- ---------- helper: auto-update updated_at ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =====================================================================
-- P1 - USERS / PROFILES
-- One row per user, linked to Supabase Auth. Also used by P2 (profile form).
-- =====================================================================
create table public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text,
  full_name          text,
  avatar_url         text,
  -- P2: profile form
  education_level    text,            -- 'Intermediate','BS','MS','PhD'
  institution        text,
  major              text,
  cgpa               numeric(3,2) check (cgpa between 0 and 4),
  graduation_year    int,
  skills             text[] default '{}',
  interests          text[] default '{}',
  country            text default 'Pakistan',
  bio                text,
  -- P1: profile-completion redirect
  profile_completed  boolean not null default false,
  -- P2: dark/light theme
  theme              text not null default 'light' check (theme in ('light','dark')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create trigger trg_profiles_updated
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-create a profile row whenever someone signs up (email or Google)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =====================================================================
-- P2 - CV / TRANSCRIPT UPLOADS
-- The file itself goes in Supabase Storage; this table stores the info.
-- parsed_data = what the AI extracted from the CV (for auto-fill).
-- =====================================================================
create table public.documents (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  doc_type     text not null check (doc_type in ('cv','transcript','other')),
  file_name    text not null,
  file_path    text not null,          -- path inside the Storage bucket
  mime_type    text,                   -- application/pdf, .docx, etc.
  parsed_data  jsonb,
  created_at   timestamptz not null default now()
);
create index on public.documents(user_id);

-- =====================================================================
-- OPPORTUNITIES (shared by everyone: scraper fills this)
-- =====================================================================
create table public.opportunities (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  organization   text,
  category       text not null check (category in ('scholarship','internship','exchange','fellowship','grant','job')),
  description    text,
  eligibility_text text,               -- raw eligibility text from the website
  levels         text[] default '{}',  -- {'BS','MS','PhD'}
  fields         text[] default '{}',  -- {'CS','Engineering'}
  country        text,                 -- host country
  funding        text,                 -- 'fully funded','partial', etc.
  deadline       date,
  apply_url      text,
  source_url     text unique,          -- stops duplicates when re-scraping
  source_name    text,                 -- 'HEC','DAAD','Chevening'...
  is_active      boolean not null default true,
  scraped_at     timestamptz default now(),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index on public.opportunities(category);
create index on public.opportunities(deadline);
create index on public.opportunities(is_active);

create trigger trg_opportunities_updated
before update on public.opportunities
for each row execute function public.set_updated_at();

-- Full-text search for P4 (AI Search Assistant)
alter table public.opportunities
  add column search_vector tsvector
  generated always as (
    to_tsvector('english',
      coalesce(title,'') || ' ' || coalesce(organization,'') || ' ' ||
      coalesce(description,'') || ' ' || coalesce(country,''))
  ) stored;
create index on public.opportunities using gin(search_vector);

-- =====================================================================
-- P3 / P5 - STRUCTURED REQUIREMENTS
-- One row per requirement so the Eligibility Checker and Gap Analyzer
-- can compare them with the student's profile.
-- Example: type='min_cgpa', value='3.0', is_mandatory=true
-- =====================================================================
create table public.opportunity_requirements (
  id              uuid primary key default gen_random_uuid(),
  opportunity_id  uuid not null references public.opportunities(id) on delete cascade,
  req_type        text not null check (req_type in
                    ('min_cgpa','degree_level','field_of_study','skill','language',
                     'nationality','max_age','document','experience','other')),
  req_value       text,                 -- '3.0', 'MS', 'IELTS 6.5', 'Pakistani'
  description     text,                 -- human-readable sentence
  is_mandatory    boolean not null default true
);
create index on public.opportunity_requirements(opportunity_id);

-- =====================================================================
-- P2 - RECOMMENDATIONS (ranked list per user)
-- =====================================================================
create table public.recommendations (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  opportunity_id  uuid not null references public.opportunities(id) on delete cascade,
  rank            int,
  score           numeric(5,2),         -- 0-100
  reason          text,
  created_at      timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

-- =====================================================================
-- P3 - ELIGIBILITY RESULTS (qualify / partially / no)
-- =====================================================================
create table public.eligibility_results (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  opportunity_id  uuid not null references public.opportunities(id) on delete cascade,
  status          text not null check (status in ('qualify','partial','not_qualify')),
  match_score     numeric(5,2),         -- 0-100 %
  reasons         jsonb default '[]',   -- [{"req":"min_cgpa","met":false,"note":"Need 3.0, you have 2.8"}]
  is_public       boolean not null default false,   -- shareable result
  share_token     uuid not null default gen_random_uuid(),
  checked_at      timestamptz not null default now(),
  unique (user_id, opportunity_id)
);
create unique index on public.eligibility_results(share_token);

-- =====================================================================
-- P4 - SAVED / BOOKMARKS + NOTIFICATIONS + CHAT HISTORY
-- =====================================================================
create table public.saved_opportunities (
  user_id         uuid not null references public.profiles(id) on delete cascade,
  opportunity_id  uuid not null references public.opportunities(id) on delete cascade,
  saved_at        timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table public.notifications (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  opportunity_id  uuid references public.opportunities(id) on delete cascade,
  message         text not null,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);
create index on public.notifications(user_id, is_read);

create table public.chat_messages (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  role        text not null check (role in ('user','assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);
create index on public.chat_messages(user_id, created_at);

-- =====================================================================
-- P5 - GAP ANALYSIS + PROGRESS TRACKER
-- =====================================================================
create table public.gap_analyses (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  opportunity_id  uuid not null references public.opportunities(id) on delete cascade,
  missing         jsonb default '[]',   -- list of missing requirements
  created_at      timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table public.improvement_steps (
  id              uuid primary key default gen_random_uuid(),
  gap_analysis_id uuid not null references public.gap_analyses(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  title           text not null,        -- 'Take IELTS', 'Learn Python'
  step_type       text check (step_type in ('course','skill','exam','document','experience','other')),
  resource_url    text,                 -- suggested course link
  status          text not null default 'todo' check (status in ('todo','in_progress','done')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.improvement_steps(user_id);

create trigger trg_steps_updated
before update on public.improvement_steps
for each row execute function public.set_updated_at();

-- =====================================================================
-- ROW LEVEL SECURITY (so users only see their own private data)
-- =====================================================================
alter table public.profiles                 enable row level security;
alter table public.documents                enable row level security;
alter table public.opportunities            enable row level security;
alter table public.opportunity_requirements enable row level security;
alter table public.recommendations          enable row level security;
alter table public.eligibility_results      enable row level security;
alter table public.saved_opportunities      enable row level security;
alter table public.notifications            enable row level security;
alter table public.chat_messages            enable row level security;
alter table public.gap_analyses             enable row level security;
alter table public.improvement_steps        enable row level security;

-- Opportunities + requirements: anyone can read, only service role writes
create policy "opps readable by all"  on public.opportunities
  for select using (true);
create policy "reqs readable by all"  on public.opportunity_requirements
  for select using (true);

-- Profiles: users read/update only their own
create policy "own profile select" on public.profiles
  for select using (auth.uid() = id);
create policy "own profile update" on public.profiles
  for update using (auth.uid() = id);

-- Private per-user tables: full access to own rows only
create policy "own documents"        on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own recommendations"  on public.recommendations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own eligibility"      on public.eligibility_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own saved"            on public.saved_opportunities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own notifications"    on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own chat"             on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own gap analyses"     on public.gap_analyses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own steps"            on public.improvement_steps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Shareable eligibility results: anyone with the link can view if is_public
create policy "public eligibility share" on public.eligibility_results
  for select using (is_public = true);

-- =====================================================================
-- SAMPLE DATA (delete later) - so teammates have something to test with
-- =====================================================================
insert into public.opportunities (title, organization, category, description, levels, fields, country, funding, deadline, apply_url, source_url, source_name)
values
 ('HEC Need Based Scholarship', 'HEC Pakistan', 'scholarship', 'Financial support for deserving undergraduate students.', '{BS}', '{All}', 'Pakistan', 'fully funded', '2027-03-15', 'https://hec.gov.pk', 'https://hec.gov.pk/sample-1', 'HEC'),
 ('Chevening Scholarship', 'UK Government', 'scholarship', 'One-year fully funded masters in the UK.', '{MS}', '{All}', 'United Kingdom', 'fully funded', '2027-02-01', 'https://www.chevening.org', 'https://www.chevening.org/sample-2', 'Chevening'),
 ('Summer Software Internship', 'Sample Tech Ltd', 'internship', 'Three-month paid internship for CS students.', '{BS}', '{CS,SE}', 'Pakistan', 'paid', '2027-04-30', 'https://example.com/apply', 'https://example.com/sample-3', 'Manual');

insert into public.opportunity_requirements (opportunity_id, req_type, req_value, description, is_mandatory)
select id, 'min_cgpa', '3.0', 'Minimum CGPA of 3.0', true
from public.opportunities where title = 'Chevening Scholarship';
