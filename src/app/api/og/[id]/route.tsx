import { ImageResponse } from 'next/og'
import { SEED_DEALS } from '@/lib/data/seed'
import { getDealTypeLabel } from '@/lib/utils/cn'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const deal = SEED_DEALS.find((d) => d.id === id) ?? SEED_DEALS[0]

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#09090b',
          padding: '48px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>N</span>
          </div>
          <span
            style={{
              color: '#71717a',
              fontSize: '14px',
              fontWeight: '600',
              letterSpacing: '0.1em',
            }}
          >
            NEXUS · DEAL INTELLIGENCE
          </span>
        </div>

        {/* Main content */}
        <div style={{ display: 'flex', flex: 1, gap: '48px', alignItems: 'flex-start' }}>
          {/* Left column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '8px',
              }}
            >
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#818cf8',
                  background: 'rgba(79,70,229,0.15)',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  border: '1px solid rgba(99,102,241,0.3)',
                }}
              >
                {deal.sector}
              </span>
              <span style={{ color: '#52525b', fontSize: '13px' }}>{deal.geography}</span>
            </div>

            <h1
              style={{
                fontSize: '52px',
                fontWeight: '800',
                color: '#fafafa',
                lineHeight: 1.1,
                marginBottom: '16px',
              }}
            >
              {deal.company_name}
            </h1>

            <p
              style={{
                fontSize: '17px',
                color: '#a1a1aa',
                lineHeight: 1.6,
                marginBottom: '24px',
                maxWidth: '500px',
              }}
            >
              {deal.ai_summary.length > 140
                ? deal.ai_summary.slice(0, 140) + '...'
                : deal.ai_summary}
            </p>

            {/* Lead investors */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#52525b', fontSize: '14px' }}>Led by</span>
              <span style={{ color: '#e4e4e7', fontSize: '14px', fontWeight: '600' }}>
                {deal.lead_investors.join(', ')}
              </span>
            </div>
          </div>

          {/* Right column */}
          <div
            style={{
              width: '260px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div>
              <p
                style={{
                  color: '#52525b',
                  fontSize: '12px',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                Amount Raised
              </p>
              <p style={{ color: '#fafafa', fontSize: '36px', fontWeight: '800' }}>
                {deal.amount_raised_display ?? '$?M'}
              </p>
            </div>
            <div>
              <p
                style={{
                  color: '#52525b',
                  fontSize: '12px',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                Round
              </p>
              <p style={{ color: '#818cf8', fontSize: '16px', fontWeight: '700' }}>
                {getDealTypeLabel(deal.deal_type)}
              </p>
            </div>
            {deal.valuation_display && (
              <div>
                <p
                  style={{
                    color: '#52525b',
                    fontSize: '12px',
                    marginBottom: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  Valuation
                </p>
                <p style={{ color: '#e4e4e7', fontSize: '18px', fontWeight: '700' }}>
                  {deal.valuation_display}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '20px',
            marginTop: '20px',
          }}
        >
          <span style={{ color: '#3f3f46', fontSize: '13px' }}>
            nexus-five-brown-71.vercel.app
          </span>
          <span style={{ color: '#3f3f46', fontSize: '13px' }}>AI-Native Deal Intelligence</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
