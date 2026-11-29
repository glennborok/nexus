/**
 * POST /api/setup/seed
 * Seeds the database with demo data after schema is applied.
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SEED_DEALS, SEED_INVESTORS, SEED_COMPANIES } from '@/lib/data/seed'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
)

// Deterministic UUIDs for seed data so re-runs are idempotent
const DEAL_UUIDS = [
  'a1000000-0000-0000-0000-000000000001',
  'a1000000-0000-0000-0000-000000000002',
  'a1000000-0000-0000-0000-000000000003',
  'a1000000-0000-0000-0000-000000000004',
  'a1000000-0000-0000-0000-000000000005',
]
const INVESTOR_UUIDS = [
  'b2000000-0000-0000-0000-000000000001',
]
const COMPANY_UUIDS = [
  'c3000000-0000-0000-0000-000000000001',
]
const JOB_UUIDS = [
  'd4000000-0000-0000-0000-000000000001',
  'd4000000-0000-0000-0000-000000000002',
]

export async function POST(_req: NextRequest) {
  const results: Record<string, unknown> = {}

  // ── Deals ──────────────────────────────────────────────────
  const dealsToInsert = SEED_DEALS.map((d, i) => ({
    id: DEAL_UUIDS[i],
    company_name: d.company_name,
    company_logo: d.company_logo,
    company_website: d.company_website,
    amount_raised: d.amount_raised,
    amount_raised_display: d.amount_raised_display,
    deal_type: d.deal_type,
    status: d.status,
    announced_at: d.announced_at,
    sector: d.sector,
    subsector: d.subsector,
    geography: d.geography,
    lead_investors: d.lead_investors,
    all_investors: d.all_investors,
    valuation: d.valuation,
    valuation_display: d.valuation_display,
    description: d.description,
    ai_summary: d.ai_summary,
    ai_insights: d.ai_insights,
    ai_why_it_matters: d.ai_why_it_matters,
    tags: d.tags,
    views_count: d.views_count,
    comments_count: d.comments_count,
    trending_score: d.trending_score,
  }))

  const { error: dealsError, count: dealsCount } = await supabaseAdmin
    .from('deals')
    .upsert(dealsToInsert, { onConflict: 'id', count: 'exact' })

  results.deals = dealsError ? { error: dealsError.message } : { inserted: dealsCount }

  // ── Investors ──────────────────────────────────────────────
  const investorsToInsert = SEED_INVESTORS.map((inv, i) => ({
    id: INVESTOR_UUIDS[i],
    name: inv.name,
    firm: inv.firm,
    avatar_url: inv.avatar_url,
    bio: inv.bio,
    ai_bio: inv.ai_bio,
    location: inv.location,
    website: inv.website,
    twitter: inv.twitter,
    claimed: inv.claimed,
    deal_count: inv.deal_count,
    total_deployed: inv.total_deployed,
    focus_sectors: inv.focus_sectors,
    focus_stages: inv.focus_stages,
    check_size_min: inv.check_size_min,
    check_size_max: inv.check_size_max,
    thesis: inv.thesis,
    co_investors: inv.co_investors,
    verified: inv.verified,
    badges: inv.badges,
    ai_insights: inv.ai_insights,
  }))

  const { error: investorsError, count: investorsCount } = await supabaseAdmin
    .from('investors')
    .upsert(investorsToInsert, { onConflict: 'id', count: 'exact' })

  results.investors = investorsError ? { error: investorsError.message } : { inserted: investorsCount }

  // ── Companies ──────────────────────────────────────────────
  const companiesToInsert = SEED_COMPANIES.map((c, i) => ({
    id: COMPANY_UUIDS[i],
    name: c.name,
    logo_url: c.logo_url,
    website: c.website,
    description: c.description,
    ai_description: c.ai_description,
    sector: c.sector,
    subsectors: c.subsectors,
    stage: c.stage,
    founded_year: c.founded_year,
    headcount: c.headcount,
    headcount_range: c.headcount_range,
    location: c.location,
    claimed: c.claimed,
    total_raised: c.total_raised,
    investors: c.investors,
    ai_hiring_signals: c.ai_hiring_signals,
    ai_sales_insights: c.ai_sales_insights,
    ai_investor_signals: c.ai_investor_signals,
    tech_stack: c.tech_stack,
    badges: c.badges,
    verified: c.verified,
  }))

  const { error: companiesError, count: companiesCount } = await supabaseAdmin
    .from('companies')
    .upsert(companiesToInsert, { onConflict: 'id', count: 'exact' })

  results.companies = companiesError ? { error: companiesError.message } : { inserted: companiesCount }

  // ── Job Listings ───────────────────────────────────────────
  const jobs = SEED_COMPANIES.flatMap((c, ci) =>
    c.open_roles.map((role, ri) => ({
      id: JOB_UUIDS[ri] ?? `d4000000-0000-0000-000${ci}-${String(ri).padStart(12, '0')}`,
      company_id: COMPANY_UUIDS[ci],
      title: role.title,
      department: role.department,
      location: role.location,
      remote: role.remote,
      salary_range: role.salary_range,
      requirements: role.requirements,
      posted_at: role.posted_at,
      active: true,
    }))
  )

  const { error: jobsError, count: jobsCount } = await supabaseAdmin
    .from('job_listings')
    .upsert(jobs, { onConflict: 'id', count: 'exact' })

  results.jobs = jobsError ? { error: jobsError.message } : { inserted: jobsCount }

  // ── Portfolio Companies ────────────────────────────────────
  const portfolioRows = SEED_INVESTORS.flatMap((inv, ii) =>
    inv.portfolio.map((p, pi) => ({
      id: `e5000000-000${ii}-0000-0000-${String(pi).padStart(12, '0')}`,
      investor_id: INVESTOR_UUIDS[ii],
      company_name: p.name,
      company_logo: p.logo,
      sector: p.sector,
      stage: p.stage,
      invested_at: p.invested_at,
      status: p.status,
    }))
  )

  const { error: portfolioError, count: portfolioCount } = await supabaseAdmin
    .from('portfolio_companies')
    .upsert(portfolioRows, { onConflict: 'id', count: 'exact' })

  results.portfolio = portfolioError ? { error: portfolioError.message } : { inserted: portfolioCount }

  const hasErrors = Object.values(results).some((r) => (r as Record<string, unknown>).error)
  return NextResponse.json({ success: !hasErrors, results })
}
