-- ─── Extensions ──────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "vector";
create extension if not exists "pg_trgm";

-- ─── Users / Profiles ─────────────────────────────────────────────────────────
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text default 'talent' check (role in ('investor', 'talent', 'company', 'admin')),
  claimed_entity_id uuid,
  claimed_entity_type text check (claimed_entity_type in ('investor', 'company', 'talent')),
  onboarding_completed boolean default false,
  voice_onboarded boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Deals ───────────────────────────────────────────────────────────────────
create table public.deals (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  company_logo text,
  company_website text,
  amount_raised bigint,
  amount_raised_display text,
  deal_type text not null check (deal_type in ('pre_seed','seed','series_a','series_b','series_c','series_d_plus','bridge','growth','ipo','acquisition','spac')),
  status text default 'announced' check (status in ('announced','closed','rumored','withdrawn')),
  announced_at timestamptz default now(),
  closed_at timestamptz,
  sector text not null,
  subsector text,
  geography text default 'United States',
  lead_investors text[] default '{}',
  all_investors text[] default '{}',
  valuation bigint,
  valuation_display text,
  description text,
  ai_summary text,
  ai_insights text[] default '{}',
  ai_why_it_matters text,
  source_urls text[] default '{}',
  tags text[] default '{}',
  views_count integer default 0,
  comments_count integer default 0,
  trending_score float default 0,
  embedding vector(1536),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index deals_sector_idx on public.deals(sector);
create index deals_deal_type_idx on public.deals(deal_type);
create index deals_announced_at_idx on public.deals(announced_at desc);
create index deals_trending_idx on public.deals(trending_score desc);
create index deals_embedding_idx on public.deals using ivfflat (embedding vector_cosine_ops);
create index deals_search_idx on public.deals using gin(to_tsvector('english', company_name || ' ' || coalesce(description,'') || ' ' || coalesce(ai_summary,'')));

-- ─── Attributions ────────────────────────────────────────────────────────────
create table public.attributions (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid references public.deals on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  role text not null, -- 'lead_investor', 'co_investor', 'advisor', 'founder', 'operator'
  verified boolean default false,
  claimed_at timestamptz default now(),
  unique(deal_id, user_id)
);

-- ─── Deal Comments ────────────────────────────────────────────────────────────
create table public.deal_comments (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid references public.deals on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  content text not null,
  ai_moderated boolean default false,
  likes_count integer default 0,
  parent_id uuid references public.deal_comments(id),
  created_at timestamptz default now()
);

-- ─── Deal Reactions ───────────────────────────────────────────────────────────
create table public.deal_reactions (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid references public.deals on delete cascade not null,
  user_id uuid references public.profiles on delete cascade not null,
  emoji text not null,
  created_at timestamptz default now(),
  unique(deal_id, user_id, emoji)
);

-- ─── Investors ────────────────────────────────────────────────────────────────
create table public.investors (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  firm text,
  avatar_url text,
  cover_url text,
  bio text,
  ai_bio text,
  location text,
  website text,
  twitter text,
  linkedin text,
  claimed boolean default false,
  claimed_by uuid references public.profiles,
  deal_count integer default 0,
  total_deployed bigint,
  focus_sectors text[] default '{}',
  focus_stages text[] default '{}',
  check_size_min bigint,
  check_size_max bigint,
  thesis text,
  co_investors text[] default '{}',
  verified boolean default false,
  badges text[] default '{}',
  ai_insights text[] default '{}',
  embedding vector(1536),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Portfolio ────────────────────────────────────────────────────────────────
create table public.portfolio_companies (
  id uuid primary key default uuid_generate_v4(),
  investor_id uuid references public.investors on delete cascade not null,
  company_name text not null,
  company_logo text,
  sector text,
  stage text,
  invested_at timestamptz,
  status text default 'active' check (status in ('active','exited','acquired','ipo','writeoff')),
  deal_id uuid references public.deals
);

-- ─── Talent Profiles ─────────────────────────────────────────────────────────
create table public.talent_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles on delete cascade unique not null,
  full_name text not null,
  headline text,
  avatar_url text,
  cover_url text,
  location text,
  bio text,
  ai_bio text,
  ai_strengths text[] default '{}',
  ai_insights text[] default '{}',
  skills jsonb default '[]',
  experience jsonb default '[]',
  projects jsonb default '[]',
  education jsonb default '[]',
  open_to_work boolean default false,
  desired_roles text[] default '{}',
  desired_sectors text[] default '{}',
  compensation_range text,
  website text,
  github text,
  twitter text,
  linkedin text,
  resume_url text,
  verified boolean default false,
  featured boolean default false,
  profile_completeness integer default 0,
  voice_onboarded boolean default false,
  vouch_count integer default 0,
  embedding vector(1536),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Vouches ─────────────────────────────────────────────────────────────────
create table public.vouches (
  id uuid primary key default uuid_generate_v4(),
  talent_id uuid references public.talent_profiles on delete cascade not null,
  voucher_id uuid references public.profiles on delete cascade not null,
  content text not null,
  relationship text not null,
  verified boolean default false,
  created_at timestamptz default now(),
  unique(talent_id, voucher_id)
);

-- ─── Companies ───────────────────────────────────────────────────────────────
create table public.companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  logo_url text,
  cover_url text,
  website text,
  description text,
  ai_description text,
  sector text,
  subsectors text[] default '{}',
  stage text,
  founded_year integer,
  headcount integer,
  headcount_range text,
  location text,
  linkedin_url text,
  twitter text,
  claimed boolean default false,
  claimed_by uuid references public.profiles,
  total_raised bigint,
  investors text[] default '{}',
  ai_hiring_signals text[] default '{}',
  ai_sales_insights text[] default '{}',
  ai_investor_signals text[] default '{}',
  tech_stack text[] default '{}',
  badges text[] default '{}',
  verified boolean default false,
  embedding vector(1536),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Job Listings ────────────────────────────────────────────────────────────
create table public.job_listings (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references public.companies on delete cascade not null,
  title text not null,
  department text,
  location text,
  remote boolean default false,
  salary_range text,
  requirements text[] default '{}',
  description text,
  posted_at timestamptz default now(),
  active boolean default true
);

-- ─── Intro Requests ───────────────────────────────────────────────────────────
create table public.intro_requests (
  id uuid primary key default uuid_generate_v4(),
  requester_id uuid references public.profiles not null,
  target_id uuid references public.profiles not null,
  connector_id uuid references public.profiles,
  message text not null,
  status text default 'pending' check (status in ('pending','accepted','declined','connected')),
  created_at timestamptz default now()
);

-- ─── Notifications ────────────────────────────────────────────────────────────
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles on delete cascade not null,
  type text not null,
  title text not null,
  body text,
  action_url text,
  read boolean default false,
  created_at timestamptz default now()
);

-- ─── Voice Onboarding Sessions ────────────────────────────────────────────────
create table public.voice_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles on delete cascade not null,
  messages jsonb default '[]',
  extracted_profile jsonb default '{}',
  completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── Deal Saves / Bookmarks ───────────────────────────────────────────────────
create table public.saved_deals (
  user_id uuid references public.profiles on delete cascade not null,
  deal_id uuid references public.deals on delete cascade not null,
  created_at timestamptz default now(),
  primary key (user_id, deal_id)
);

-- ─── Follows ─────────────────────────────────────────────────────────────────
create table public.follows (
  follower_id uuid references public.profiles on delete cascade not null,
  following_id uuid references public.profiles on delete cascade not null,
  entity_type text not null check (entity_type in ('profile','investor','company')),
  entity_id uuid not null,
  created_at timestamptz default now(),
  primary key (follower_id, entity_id, entity_type)
);

-- ─── RLS Policies ────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.deals enable row level security;
alter table public.attributions enable row level security;
alter table public.deal_comments enable row level security;
alter table public.deal_reactions enable row level security;
alter table public.investors enable row level security;
alter table public.portfolio_companies enable row level security;
alter table public.talent_profiles enable row level security;
alter table public.vouches enable row level security;
alter table public.companies enable row level security;
alter table public.job_listings enable row level security;
alter table public.notifications enable row level security;
alter table public.saved_deals enable row level security;
alter table public.follows enable row level security;

-- Public read access for core entities
create policy "Public read deals" on public.deals for select using (true);
create policy "Public read investors" on public.investors for select using (true);
create policy "Public read talent" on public.talent_profiles for select using (true);
create policy "Public read companies" on public.companies for select using (true);
create policy "Public read comments" on public.deal_comments for select using (true);
create policy "Public read attributions" on public.attributions for select using (true);
create policy "Public read portfolio" on public.portfolio_companies for select using (true);
create policy "Public read vouches" on public.vouches for select using (true);
create policy "Public read jobs" on public.job_listings for select using (true);

-- Profile access
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Authenticated write access
create policy "Auth users create comments" on public.deal_comments for insert with check (auth.uid() = user_id);
create policy "Auth users create reactions" on public.deal_reactions for insert with check (auth.uid() = user_id);
create policy "Auth users claim attribution" on public.attributions for insert with check (auth.uid() = user_id);
create policy "Auth users save deals" on public.saved_deals for all using (auth.uid() = user_id);
create policy "Auth users follow" on public.follows for all using (auth.uid() = follower_id);
create policy "Auth users read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Auth users update own notifications" on public.notifications for update using (auth.uid() = user_id);

-- Talent profile management
create policy "Users manage own talent profile" on public.talent_profiles for all using (auth.uid() = user_id);
create policy "Auth users vouch others" on public.vouches for insert with check (auth.uid() = voucher_id);

-- ─── Functions ───────────────────────────────────────────────────────────────
create or replace function increment_deal_views(deal_id uuid)
returns void language sql security definer as $$
  update public.deals set views_count = views_count + 1 where id = deal_id;
$$;

create or replace function update_trending_score()
returns trigger language plpgsql as $$
begin
  update public.deals
  set trending_score = (
    (views_count * 0.1) +
    (comments_count * 2.0) +
    (extract(epoch from now() - announced_at) / -3600 * 0.5)
  )
  where id = new.deal_id;
  return new;
end;
$$;

create trigger update_deal_trending
after insert on public.deal_comments
for each row execute procedure update_trending_score();
