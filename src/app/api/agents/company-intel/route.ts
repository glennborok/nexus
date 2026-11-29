import { NextRequest, NextResponse } from 'next/server'
import { generateCompanyIntelligence } from '@/lib/agents/intelligence'
import { SEED_COMPANIES } from '@/lib/data/seed'

export async function POST(req: NextRequest) {
  const { companyId } = await req.json()

  const company = SEED_COMPANIES.find((c) => c.id === companyId) ?? SEED_COMPANIES[0]

  const intel = await generateCompanyIntelligence(company)

  return NextResponse.json(intel)
}
