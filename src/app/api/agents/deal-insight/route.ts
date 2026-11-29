import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { SEED_DEALS } from '@/lib/data/seed'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

export async function POST(req: NextRequest) {
  const { dealId, question } = await req.json()

  const deal = SEED_DEALS.find((d) => d.id === dealId) ?? SEED_DEALS[0]

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      const claudeStream = anthropic.messages.stream({
        model: 'claude-sonnet-4-6',
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: `You are an expert VC analyst. Answer this question about the following deal concisely and with specific insights. No fluff.

Deal: ${deal.company_name} raised ${deal.amount_raised_display} (${deal.deal_type}) in ${deal.sector}
Investors: ${deal.all_investors.join(', ')}
Summary: ${deal.ai_summary}
Insights: ${deal.ai_insights?.join(' | ')}

Question: ${question}`,
          },
        ],
      })

      for await (const event of claudeStream) {
        if (
          event.type === 'content_block_delta' &&
          event.delta.type === 'text_delta'
        ) {
          controller.enqueue(encoder.encode(event.delta.text))
        }
      }

      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
    },
  })
}
