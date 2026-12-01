'use client'

export function useAnalytics() {
  function track(event: string, properties?: Record<string, unknown>) {
    if (typeof window === 'undefined') return
    console.log(`[Nexus] ${event}`, properties ?? {})
    // window.analytics?.track(event, properties) // uncomment for Segment
  }
  return { track }
}
