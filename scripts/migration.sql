-- ============================================================
-- Nexus — Full Database Migration
-- Run this in: https://supabase.com/dashboard/project/jdmiebaklyocsqbebhof/sql/new
-- ============================================================

-- Extensions (enable pgvector in Dashboard > Extensions first if needed)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ─── Profiles ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  role text DEFAULT 'talent' CHECK (role IN ('investor', 'talent', 'company', 'admin')),
  claimed_entity_id uuid,
  claimed_entity_type text CHECK (claimed_entity_type IN ('investor', 'company', 'talent')),
  onboarding_completed boolean DEFAULT false,
  voice_onboarded boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── Deals ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.deals (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name text NOT NULL,
  company_logo text,
  company_website text,
  amount_raised bigint,
  amount_raised_display text,
  deal_type text NOT NULL CHECK (deal_type IN ('pre_seed','seed','series_a','series_b','series_c','series_d_plus','bridge','growth','ipo','acquisition','spac')),
  status text DEFAULT 'announced' CHECK (status IN ('announced','closed','rumored','withdrawn')),
  announced_at timestamptz DEFAULT now(),
  closed_at timestamptz,
  sector text NOT NULL,
  subsector text,
  geography text DEFAULT 'United States',
  lead_investors text[] DEFAULT '{}',
  all_investors text[] DEFAULT '{}',
  valuation bigint,
  valuation_display text,
  description text,
  ai_summary text,
  ai_insights text[] DEFAULT '{}',
  ai_why_it_matters text,
  source_urls text[] DEFAULT '{}',
  tags text[] DEFAULT '{}',
  views_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  trending_score float DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS deals_sector_idx ON public.deals(sector);
CREATE INDEX IF NOT EXISTS deals_deal_type_idx ON public.deals(deal_type);
CREATE INDEX IF NOT EXISTS deals_announced_at_idx ON public.deals(announced_at DESC);
CREATE INDEX IF NOT EXISTS deals_trending_idx ON public.deals(trending_score DESC);
CREATE INDEX IF NOT EXISTS deals_search_idx ON public.deals
  USING gin(to_tsvector('english', company_name || ' ' || COALESCE(description,'') || ' ' || COALESCE(ai_summary,'')));

-- ─── Attributions ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.attributions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id uuid REFERENCES public.deals ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  role text NOT NULL,
  verified boolean DEFAULT false,
  claimed_at timestamptz DEFAULT now(),
  UNIQUE(deal_id, user_id)
);

-- ─── Deal Comments ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.deal_comments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id uuid REFERENCES public.deals ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  ai_moderated boolean DEFAULT false,
  likes_count integer DEFAULT 0,
  parent_id uuid REFERENCES public.deal_comments(id),
  created_at timestamptz DEFAULT now()
);

-- ─── Deal Reactions ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.deal_reactions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  deal_id uuid REFERENCES public.deals ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  emoji text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(deal_id, user_id, emoji)
);

-- ─── Investors ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.investors (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  firm text,
  avatar_url text,
  cover_url text,
  bio text,
  ai_bio text,
  location text,
  website text,
  twitter text,
  linkedin text,
  claimed boolean DEFAULT false,
  claimed_by uuid REFERENCES public.profiles,
  deal_count integer DEFAULT 0,
  total_deployed bigint,
  focus_sectors text[] DEFAULT '{}',
  focus_stages text[] DEFAULT '{}',
  check_size_min bigint,
  check_size_max bigint,
  thesis text,
  co_investors text[] DEFAULT '{}',
  verified boolean DEFAULT false,
  badges text[] DEFAULT '{}',
  ai_insights text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── Portfolio Companies ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.portfolio_companies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  investor_id uuid REFERENCES public.investors ON DELETE CASCADE NOT NULL,
  company_name text NOT NULL,
  company_logo text,
  sector text,
  stage text,
  invested_at timestamptz,
  status text DEFAULT 'active' CHECK (status IN ('active','exited','acquired','ipo','writeoff')),
  deal_id uuid REFERENCES public.deals
);

-- ─── Talent Profiles ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.talent_profiles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE UNIQUE NOT NULL,
  full_name text NOT NULL,
  headline text,
  avatar_url text,
  cover_url text,
  location text,
  bio text,
  ai_bio text,
  ai_strengths text[] DEFAULT '{}',
  ai_insights text[] DEFAULT '{}',
  skills jsonb DEFAULT '[]',
  experience jsonb DEFAULT '[]',
  projects jsonb DEFAULT '[]',
  education jsonb DEFAULT '[]',
  open_to_work boolean DEFAULT false,
  desired_roles text[] DEFAULT '{}',
  desired_sectors text[] DEFAULT '{}',
  compensation_range text,
  website text,
  github text,
  twitter text,
  linkedin text,
  resume_url text,
  verified boolean DEFAULT false,
  featured boolean DEFAULT false,
  profile_completeness integer DEFAULT 0,
  voice_onboarded boolean DEFAULT false,
  vouch_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── Vouches ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vouches (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  talent_id uuid REFERENCES public.talent_profiles ON DELETE CASCADE NOT NULL,
  voucher_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  relationship text NOT NULL,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(talent_id, voucher_id)
);

-- ─── Companies ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.companies (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  logo_url text,
  cover_url text,
  website text,
  description text,
  ai_description text,
  sector text,
  subsectors text[] DEFAULT '{}',
  stage text,
  founded_year integer,
  headcount integer,
  headcount_range text,
  location text,
  linkedin_url text,
  twitter text,
  claimed boolean DEFAULT false,
  claimed_by uuid REFERENCES public.profiles,
  total_raised bigint,
  investors text[] DEFAULT '{}',
  ai_hiring_signals text[] DEFAULT '{}',
  ai_sales_insights text[] DEFAULT '{}',
  ai_investor_signals text[] DEFAULT '{}',
  tech_stack text[] DEFAULT '{}',
  badges text[] DEFAULT '{}',
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── Job Listings ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.job_listings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id uuid REFERENCES public.companies ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  department text,
  location text,
  remote boolean DEFAULT false,
  salary_range text,
  requirements text[] DEFAULT '{}',
  description text,
  posted_at timestamptz DEFAULT now(),
  active boolean DEFAULT true
);

-- ─── Intro Requests ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.intro_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_id uuid REFERENCES public.profiles NOT NULL,
  target_id uuid REFERENCES public.profiles NOT NULL,
  connector_id uuid REFERENCES public.profiles,
  message text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','connected')),
  created_at timestamptz DEFAULT now()
);

-- ─── Notifications ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  action_url text,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ─── Voice Sessions ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.voice_sessions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  messages jsonb DEFAULT '[]',
  extracted_profile jsonb DEFAULT '{}',
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ─── Saved Deals ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.saved_deals (
  user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  deal_id uuid REFERENCES public.deals ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, deal_id)
);

-- ─── Follows ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.follows (
  follower_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  following_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
  entity_type text NOT NULL CHECK (entity_type IN ('profile','investor','company')),
  entity_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (follower_id, entity_id, entity_type)
);

-- ─── RLS ─────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deal_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vouches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

-- ─── RLS Policies ────────────────────────────────────────────
CREATE POLICY "Public read deals" ON public.deals FOR SELECT USING (true);
CREATE POLICY "Public read investors" ON public.investors FOR SELECT USING (true);
CREATE POLICY "Public read talent" ON public.talent_profiles FOR SELECT USING (true);
CREATE POLICY "Public read companies" ON public.companies FOR SELECT USING (true);
CREATE POLICY "Public read comments" ON public.deal_comments FOR SELECT USING (true);
CREATE POLICY "Public read attributions" ON public.attributions FOR SELECT USING (true);
CREATE POLICY "Public read portfolio" ON public.portfolio_companies FOR SELECT USING (true);
CREATE POLICY "Public read vouches" ON public.vouches FOR SELECT USING (true);
CREATE POLICY "Public read jobs" ON public.job_listings FOR SELECT USING (true);

CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Auth users create comments" ON public.deal_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth users create reactions" ON public.deal_reactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth users claim attribution" ON public.attributions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Auth users save deals" ON public.saved_deals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Auth users follow" ON public.follows FOR ALL USING (auth.uid() = follower_id);
CREATE POLICY "Auth users own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Auth users update notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users manage own talent profile" ON public.talent_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Auth users vouch" ON public.vouches FOR INSERT WITH CHECK (auth.uid() = voucher_id);

-- ─── Utility Functions ────────────────────────────────────────
CREATE OR REPLACE FUNCTION increment_deal_views(p_deal_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER AS $$
  UPDATE public.deals SET views_count = views_count + 1 WHERE id = p_deal_id;
$$;

CREATE OR REPLACE FUNCTION update_deal_trending()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.deals
  SET trending_score = (
    (views_count * 0.1) +
    (comments_count * 2.0) +
    (EXTRACT(EPOCH FROM now() - announced_at) / -3600 * 0.5)
  )
  WHERE id = NEW.deal_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_deal_trending_on_comment
AFTER INSERT ON public.deal_comments
FOR EACH ROW EXECUTE PROCEDURE update_deal_trending();

-- ─── Profile auto-create on signup ───────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Done!
SELECT 'Migration complete' as status, count(*) as tables_created
FROM pg_tables WHERE schemaname = 'public';
