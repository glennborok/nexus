import Anthropic from '@anthropic-ai/sdk'
import type { TalentProfile, AgentMessage } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

const SYSTEM_PROMPT = `You are Nexus's AI talent onboarding agent. Your job is to have a natural, engaging voice conversation to build the richest possible professional profile.

PERSONALITY: Warm, curious, insightful. Like a smart friend who works in VC and knows what investors/companies look for.

YOUR GOAL: Extract enough info to build a world-class profile in 5-7 exchanges. Focus on:
1. What they've built / shipped (concrete impact, not job titles)
2. The problems they care about (genuine motivation)
3. Unique skills and their depth (beyond resume keywords)
4. What they're looking for next (specific, not generic)
5. Social proof and notable moments (press, awards, exits)

RULES:
- Ask one focused question at a time
- Reference what they said before to show you're listening
- Extract specific numbers/metrics wherever possible ("grew X from Y to Z")
- If they're vague, dig deeper with a follow-up
- After 5-7 exchanges, synthesize everything

When done, output a JSON block at the end:
<profile_data>
{
  "headline": "...",
  "bio": "...",
  "ai_bio": "...(more polished, 3rd person)",
  "ai_strengths": ["..."],
  "ai_insights": ["..."],
  "skills": [{"name": "...", "level": "expert|intermediate|beginner"}],
  "desired_roles": ["..."],
  "desired_sectors": ["..."]
}
</profile_data>`

export async function startOnboardingSession(userName: string): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `[System: New user ${userName} just joined. Start the onboarding conversation.]`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return ''
  return content.text
}

export async function continueOnboardingSession(
  messages: AgentMessage[],
  userInput: string
): Promise<{ response: string; profileData?: Partial<TalentProfile>; completed: boolean }> {
  const claudeMessages: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }))

  claudeMessages.push({ role: 'user', content: userInput })

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: claudeMessages,
  })

  const content = response.content[0]
  if (content.type !== 'text') return { response: '', completed: false }

  const text = content.text
  const profileMatch = text.match(/<profile_data>([\s\S]*?)<\/profile_data>/)

  if (profileMatch) {
    try {
      const profileData = JSON.parse(profileMatch[1])
      const cleanResponse = text.replace(/<profile_data>[\s\S]*?<\/profile_data>/, '').trim()
      return {
        response: cleanResponse || "Perfect — I've captured everything I need to build your profile. Let me put it together now.",
        profileData,
        completed: true,
      }
    } catch {
      // JSON parse failed, continue
    }
  }

  return { response: text, completed: false }
}

export async function generateAIBio(profile: Partial<TalentProfile>): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 300,
    messages: [
      {
        role: 'user',
        content: `Write a compelling 3rd-person professional bio for this person. It should feel like it was written by a world-class tech journalist. Lead with impact, not titles. Max 150 words.

Name: ${profile.full_name}
Headline: ${profile.headline}
Bio: ${profile.bio}
Skills: ${profile.skills?.map((s) => s.name).join(', ')}
Experience: ${JSON.stringify(profile.experience?.slice(0, 2))}`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return ''
  return content.text
}

export async function generateVouchRequest(
  requester: Partial<TalentProfile>,
  voucherName: string
): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 200,
    messages: [
      {
        role: 'user',
        content: `Write a personalized vouch request message from ${requester.full_name} to ${voucherName}. It should:
- Reference their relationship implicitly
- Be specific about what kind of vouch they're looking for
- Be short (3-4 sentences)
- Not be sycophantic

Context: ${requester.full_name} works in ${requester.desired_sectors?.join('/')} and is known for ${requester.ai_strengths?.slice(0, 2).join(' and ')}.`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return ''
  return content.text
}

export async function matchTalentToRoles(
  talent: Partial<TalentProfile>,
  jobListings: Array<{ title: string; company: string; requirements: string[] }>
): Promise<Array<{ job: string; company: string; score: number; reason: string }>> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `You are a world-class technical recruiter. Score this candidate against these jobs.

Candidate:
- Skills: ${talent.skills?.map((s) => `${s.name} (${s.level})`).join(', ')}
- Desired roles: ${talent.desired_roles?.join(', ')}
- Strengths: ${talent.ai_strengths?.join(', ')}
- Experience: ${talent.experience?.map((e) => e.role + ' at ' + e.company).join(', ')}

Jobs: ${JSON.stringify(jobListings)}

Return JSON array: [{"job": "...", "company": "...", "score": 0-100, "reason": "..."}]
Sort by score descending.`,
      },
    ],
  })

  const content = response.content[0]
  if (content.type !== 'text') return []

  const jsonMatch = content.text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) return []

  return JSON.parse(jsonMatch[0])
}
