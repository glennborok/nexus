import Anthropic from '@anthropic-ai/sdk'
import type { Company, Investor } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function generateCompanyIntelligence(company: Partial<Company>): Promise<{
  hiring_signals: string[]
  sales_insights: string[]
  investor_signals: string[]
  ai_description: string
}> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are an elite business intelligence analyst. Generate actionable intelligence for this tech company.

Company: ${company.name}
Sector: ${company.sector}
Stage: ${company.stage}
Total Raised: ${company.total_raised ? '$' + (company.total_raised / 1_000_000).toFixed(0) + 'M' : 'Unknown'}
Headcount: ${company.headcount_range ?? 'Unknown'}
Investors: ${company.investors?.join(', ') ?? 'Unknown'}

Return JSON:
{
  "ai_description": "2-3 sentence description that captures what makes this company unique",
  "hiring_signals": [
    "3-4 specific insights about their hiring patterns, what roles they're likely filling, culture signals"
  ],
  "sales_insights": [
    "3-4 insights for a sales person: buying triggers, budget signals, decision-maker patterns, tech stack needs"
  ],
  "investor_signals": [
    "3-4 insights for an investor: growth trajectory signals, market position, follow-on potential, exit scenarios"
  ]
}`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') throw new Error('Bad response')

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON')

  const parsed = JSON.parse(jsonMatch[0])
  return {
    hiring_signals: parsed.hiring_signals,
    sales_insights: parsed.sales_insights,
    investor_signals: parsed.investor_signals,
    ai_description: parsed.ai_description,
  }
}

export async function generateInvestorIntelligence(investor: Partial<Investor>): Promise<{
  ai_bio: string
  ai_insights: string[]
  thesis_summary: string
}> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 768,
    messages: [
      {
        role: 'user',
        content: `You are a venture intelligence analyst. Generate a rich profile for this investor.

Name: ${investor.name}
Firm: ${investor.firm ?? 'Independent'}
Focus Sectors: ${investor.focus_sectors?.join(', ')}
Focus Stages: ${investor.focus_stages?.join(', ')}
Portfolio: ${investor.portfolio?.map((p) => p.name).join(', ')}
Deals: ${investor.deal_count}

Return JSON:
{
  "ai_bio": "3rd-person bio that reads like a Forbes profile. Lead with track record and conviction.",
  "ai_insights": [
    "3-4 specific insights about this investor's pattern recognition, decision-making, and value-add"
  ],
  "thesis_summary": "1-2 sentence summary of their investment thesis based on portfolio patterns"
}`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') throw new Error('Bad response')

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON')

  return JSON.parse(jsonMatch[0])
}

export async function generateDailySignalDigest(
  deals: Array<{ company_name: string; deal_type: string; amount_raised_display?: string; sector: string }>,
  userPreferences: { sectors: string[]; stages: string[] }
): Promise<string> {
  const relevantDeals = deals.filter((d) => userPreferences.sectors.includes(d.sector))

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `Write a sharp, newsletter-style daily signal digest for a tech professional. Tone: smart, opinionated, forward-looking. Like a smart VC partner's morning briefing.

Today's deals:
${deals.slice(0, 10).map((d) => `- ${d.company_name}: ${d.amount_raised_display ?? 'undisclosed'} ${d.deal_type} (${d.sector})`).join('\n')}

Reader's focus: ${userPreferences.sectors.join(', ')} / ${userPreferences.stages.join(', ')}

Format: 3-4 paragraphs. Lead with the most interesting signal from today. End with a one-liner take.`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return ''
  return content.text
}

export async function runPeopleSearch(
  query: string,
  candidates: Array<{
    id: string
    full_name: string
    headline: string
    skills: string[]
    bio: string
  }>
): Promise<Array<{ id: string; score: number; match_reason: string }>> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are an elite technical recruiter. Rank these candidates for the following search query.

Search: "${query}"

Candidates: ${JSON.stringify(candidates.slice(0, 20))}

Return JSON array sorted by relevance:
[{"id": "...", "score": 0-100, "match_reason": "one sentence why they match"}]`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return []

  const jsonMatch = content.text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) return []

  return JSON.parse(jsonMatch[0])
}
