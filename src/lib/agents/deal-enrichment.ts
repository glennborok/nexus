import Anthropic from '@anthropic-ai/sdk'
import type { Deal, DealEnrichmentResult } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function enrichDeal(rawDeal: Partial<Deal>): Promise<DealEnrichmentResult> {
  const prompt = `You are an elite venture capital analyst with deep knowledge of the tech startup ecosystem.

Analyze this funding deal and provide rich intelligence:

Company: ${rawDeal.company_name}
Amount: ${rawDeal.amount_raised_display ?? 'Undisclosed'}
Round: ${rawDeal.deal_type}
Sector: ${rawDeal.sector}
Investors: ${rawDeal.all_investors?.join(', ') ?? 'Unknown'}
Description: ${rawDeal.description ?? ''}

Provide a JSON response with:
{
  "ai_summary": "2-3 sentence punchy summary of this deal for tech professionals",
  "ai_insights": [
    "3-5 specific, non-obvious insights about this deal",
    "Focus on market timing, competitive dynamics, investor signals, team signals"
  ],
  "ai_why_it_matters": "1-2 sentences on the broader market significance",
  "suggested_attribution_roles": ["founder", "co_investor", "advisor"],
  "market_signal": "bullish | bearish | neutral",
  "comparable_deals": ["company names of comparable recent deals"],
  "follow_on_probability": "high | medium | low",
  "key_risks": ["2-3 specific risks"],
  "key_tailwinds": ["2-3 specific tailwinds"]
}`

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = response.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  const jsonMatch = content.text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON in response')

  const parsed = JSON.parse(jsonMatch[0])

  return {
    deal_id: rawDeal.id ?? '',
    ai_summary: parsed.ai_summary,
    ai_insights: parsed.ai_insights,
    ai_why_it_matters: parsed.ai_why_it_matters,
    suggested_attribution: [],
    related_deals: parsed.comparable_deals ?? [],
    confidence_score: 0.85,
  }
}

export async function streamDealInsight(
  deal: Partial<Deal>,
  question: string,
  onChunk: (text: string) => void
): Promise<void> {
  const stream = anthropic.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `You are an expert VC analyst. Answer this question about the following deal concisely and with specific insights.

Deal: ${deal.company_name} raised ${deal.amount_raised_display} (${deal.deal_type}) in ${deal.sector}
Investors: ${deal.all_investors?.join(', ')}
Summary: ${deal.ai_summary}

Question: ${question}`,
      },
    ],
  })

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      onChunk(event.delta.text)
    }
  }
}

export async function generateDealShareCard(deal: Partial<Deal>): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 280,
    messages: [
      {
        role: 'user',
        content: `Generate a punchy, viral-worthy iMessage/Twitter-style share text for this deal. Max 280 chars. Include key metrics. Make it feel like insider intel.

${deal.company_name} raised ${deal.amount_raised_display} (${deal.deal_type})
Sector: ${deal.sector}
Investors: ${deal.lead_investors?.slice(0, 2).join(', ')}
Why it matters: ${deal.ai_why_it_matters}

Format: Just the share text, no quotes.`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return ''
  return content.text
}
