// ─── Core Entity Types ────────────────────────────────────────────────────────

export type UserRole = 'investor' | 'talent' | 'company' | 'admin'

export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  claimed_entity_id?: string
  claimed_entity_type?: 'investor' | 'company' | 'talent'
  created_at: string
}

// ─── Deals ───────────────────────────────────────────────────────────────────

export type DealType =
  | 'seed'
  | 'series_a'
  | 'series_b'
  | 'series_c'
  | 'series_d_plus'
  | 'pre_seed'
  | 'bridge'
  | 'growth'
  | 'ipo'
  | 'acquisition'
  | 'spac'

export type DealStatus = 'announced' | 'closed' | 'rumored' | 'withdrawn'

export interface Deal {
  id: string
  company_name: string
  company_logo?: string
  company_website?: string
  amount_raised?: number
  amount_raised_display?: string
  deal_type: DealType
  status: DealStatus
  announced_at: string
  closed_at?: string
  sector: string
  subsector?: string
  geography: string
  lead_investors: string[]
  all_investors: string[]
  valuation?: number
  valuation_display?: string
  description: string
  ai_summary: string
  ai_insights: string[]
  ai_why_it_matters: string
  source_urls: string[]
  attribution: Attribution[]
  reactions: DealReaction[]
  comments_count: number
  views_count: number
  trending_score: number
  tags: string[]
  created_at: string
  updated_at: string
}

export interface Attribution {
  id: string
  deal_id: string
  user_id: string
  user_name: string
  user_avatar?: string
  role: string // 'lead_investor', 'co_investor', 'advisor', 'founder', 'operator'
  verified: boolean
  claimed_at: string
}

export interface DealReaction {
  emoji: string
  count: number
  user_reacted: boolean
}

export interface DealComment {
  id: string
  deal_id: string
  user_id: string
  user_name: string
  user_avatar?: string
  user_role: UserRole
  content: string
  ai_moderated: boolean
  likes_count: number
  created_at: string
}

// ─── Investors ────────────────────────────────────────────────────────────────

export interface Investor {
  id: string
  name: string
  firm?: string
  avatar_url?: string
  cover_url?: string
  bio: string
  ai_bio: string
  location: string
  website?: string
  twitter?: string
  linkedin?: string
  claimed: boolean
  claimed_by?: string
  deal_count: number
  total_deployed?: number
  portfolio: PortfolioCompany[]
  focus_sectors: string[]
  focus_stages: DealType[]
  check_size_min?: number
  check_size_max?: number
  thesis: string
  co_investors: string[]
  verified: boolean
  badges: InvestorBadge[]
  ai_insights: string[]
  created_at: string
  updated_at: string
}

export interface PortfolioCompany {
  id: string
  name: string
  logo?: string
  sector: string
  stage: DealType
  invested_at: string
  status: 'active' | 'exited' | 'acquired' | 'ipo' | 'writeoff'
  deal_id?: string
}

export type InvestorBadge =
  | 'top_seed_investor'
  | 'ai_specialist'
  | 'web3_pioneer'
  | 'consumer_expert'
  | 'operator_turned_investor'
  | 'active_2024'
  | 'verified'

// ─── Talent ──────────────────────────────────────────────────────────────────

export interface TalentProfile {
  id: string
  user_id: string
  full_name: string
  headline: string
  avatar_url?: string
  cover_url?: string
  location: string
  bio: string
  ai_bio: string
  ai_strengths: string[]
  ai_insights: string[]
  skills: Skill[]
  experience: Experience[]
  projects: Project[]
  education: Education[]
  vouches: Vouch[]
  vouch_count: number
  open_to_work: boolean
  desired_roles: string[]
  desired_sectors: string[]
  compensation_range?: string
  website?: string
  github?: string
  twitter?: string
  linkedin?: string
  resume_url?: string
  verified: boolean
  featured: boolean
  profile_completeness: number
  voice_onboarded: boolean
  created_at: string
  updated_at: string
}

export interface Skill {
  name: string
  level: 'beginner' | 'intermediate' | 'expert'
  endorsed_count: number
}

export interface Experience {
  id: string
  company: string
  company_logo?: string
  role: string
  start_date: string
  end_date?: string
  current: boolean
  description: string
  ai_impact_summary: string
  tags: string[]
}

export interface Project {
  id: string
  name: string
  description: string
  url?: string
  github_url?: string
  image_url?: string
  tech_stack: string[]
  impact: string
  created_at: string
}

export interface Education {
  id: string
  institution: string
  degree: string
  field: string
  start_year: number
  end_year?: number
  current: boolean
}

export interface Vouch {
  id: string
  voucher_id: string
  voucher_name: string
  voucher_avatar?: string
  voucher_title: string
  content: string
  relationship: string
  created_at: string
  verified: boolean
}

// ─── Companies ───────────────────────────────────────────────────────────────

export interface Company {
  id: string
  name: string
  logo_url?: string
  cover_url?: string
  website?: string
  description: string
  ai_description: string
  sector: string
  subsectors: string[]
  stage: DealType
  founded_year?: number
  headcount?: number
  headcount_range?: string
  location: string
  linkedin_url?: string
  twitter?: string
  claimed: boolean
  claimed_by?: string
  deals: string[] // deal IDs
  latest_deal_id?: string
  latest_deal_amount?: string
  latest_deal_type?: DealType
  total_raised?: number
  investors: string[]
  key_people: CompanyPerson[]
  open_roles: JobListing[]
  ai_hiring_signals: string[]
  ai_sales_insights: string[]
  ai_investor_signals: string[]
  tech_stack: string[]
  badges: CompanyBadge[]
  verified: boolean
  created_at: string
  updated_at: string
}

export interface CompanyPerson {
  id: string
  name: string
  role: string
  avatar_url?: string
  linkedin_url?: string
  talent_profile_id?: string
}

export interface JobListing {
  id: string
  title: string
  department: string
  location: string
  remote: boolean
  salary_range?: string
  requirements: string[]
  ai_match_score?: number
  posted_at: string
}

export type CompanyBadge =
  | 'recently_funded'
  | 'hiring_fast'
  | 'ai_native'
  | 'hot_startup'
  | 'unicorn'
  | 'series_a_ready'
  | 'verified'

// ─── Feed & Search ────────────────────────────────────────────────────────────

export interface FeedFilter {
  deal_types?: DealType[]
  sectors?: string[]
  amount_min?: number
  amount_max?: number
  geography?: string[]
  date_from?: string
  sort_by?: 'recent' | 'trending' | 'amount' | 'comments'
}

export interface SearchQuery {
  q: string
  type: 'deals' | 'investors' | 'talent' | 'companies' | 'all'
  filters?: Record<string, string | string[] | number>
}

export interface SearchResult {
  type: 'deal' | 'investor' | 'talent' | 'company'
  id: string
  title: string
  subtitle: string
  avatar?: string
  relevance_score: number
  ai_match_reason?: string
}

// ─── AI Agent Types ───────────────────────────────────────────────────────────

export interface AgentMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface VoiceOnboardingSession {
  id: string
  user_id: string
  messages: AgentMessage[]
  extracted_profile: Partial<TalentProfile>
  completed: boolean
  created_at: string
}

export interface DealEnrichmentResult {
  deal_id: string
  ai_summary: string
  ai_insights: string[]
  ai_why_it_matters: string
  suggested_attribution: Partial<Attribution>[]
  related_deals: string[]
  confidence_score: number
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType =
  | 'new_deal'
  | 'deal_comment'
  | 'vouch_received'
  | 'intro_request'
  | 'profile_view'
  | 'attribution_claimed'
  | 'deal_trending'
  | 'warm_intro'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string
  action_url: string
  read: boolean
  created_at: string
}
