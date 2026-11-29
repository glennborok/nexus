import { NextRequest, NextResponse } from 'next/server'
import { continueOnboardingSession } from '@/lib/agents/talent-onboarding'
import type { AgentMessage } from '@/lib/types'

export async function POST(req: NextRequest) {
  const { messages, userInput } = await req.json() as {
    sessionId: string
    messages: AgentMessage[]
    userInput: string
  }

  if (!userInput?.trim()) {
    return NextResponse.json({ error: 'No input' }, { status: 400 })
  }

  // Filter to only prior assistant messages (not the current user message, which we add inside)
  const priorMessages = messages.filter((m) => !(m.role === 'user' && m.content === userInput))

  const result = await continueOnboardingSession(priorMessages, userInput)

  return NextResponse.json(result)
}
