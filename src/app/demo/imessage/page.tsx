'use client'

export const dynamic = 'force-dynamic'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Send,
  ChevronRight,
  Zap,
  Mic,
  Share2,
  Users,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  X,
} from 'lucide-react'
import { SEED_DEALS } from '@/lib/data/seed'
import { getDealTypeLabel, cn } from '@/lib/utils/cn'
import { useAnalytics } from '@/hooks/useAnalytics'

// ─── Types ──────────────────────────────────────────────────────────────────

type MsgType = 'system' | 'received' | 'sent' | 'deal_card' | 'forward_confirm' | 'recipient_join'

interface Message {
  id: string
  type: MsgType
  text?: string
  sender?: string
  time?: string
  dealId?: string
  showForwardButton?: boolean
}

// ─── Story Script ────────────────────────────────────────────────────────────

const MORNING_MESSAGES: Message[] = [
  { id: 'sys-1', type: 'system', text: 'Today · 7:14 AM' },
  {
    id: 'nex-1',
    type: 'received',
    sender: 'Nexus',
    text: "Good morning, Alex. 3 deals from investors you follow — 2 match your AI + fintech thesis.",
    time: '7:14 AM',
  },
  { id: 'deal-arch', type: 'deal_card', dealId: '6', time: '7:14 AM' },
  { id: 'deal-veritas', type: 'deal_card', dealId: '1', time: '7:14 AM' },
  {
    id: 'nex-2',
    type: 'received',
    sender: 'Nexus',
    text: "Reply with a deal name for deeper context, or tap a chip below to continue.",
    time: '7:14 AM',
  },
]

const STORY_STEPS = [
  {
    id: 'why',
    chip: 'Why does Arch AI matter?',
    sentText: 'Why does the Arch AI deal matter for my thesis?',
    response:
      "The Arch AI raise is category-defining. Sequoia paid ~12× ARR — a signal they think this becomes infrastructure, not a point tool. Michael Park led this, same as your Veritas AI deal. Two Sequoia-led AI infrastructure plays in the same portfolio cycle rarely happens. If you're building conviction around AI dev tooling, this is the most relevant deal this week.",
    stepLabel: 'Step 2 · Why it matters',
  },
  {
    id: 'context',
    chip: 'Who co-invested? Board dynamics?',
    sentText: 'Who co-invested and what are the board dynamics?',
    response:
      'Co-investors: Index Ventures and Nat Friedman (personal check, ex-GitHub CEO — credibility signal). Board seats: Michael Park (Sequoia) + one independent TBD. 24-month runway at current burn — no bridge risk. Want me to generate a share card for your LP update?',
    followUp: {
      chip: 'Generate share card',
      sentText: 'Yes, generate the share card',
    },
    stepLabel: 'Step 3 · Context request',
  },
  {
    id: 'card',
    chip: 'Generate share card',
    sentText: 'Yes, generate the share card',
    response: 'Here you go. Tap the card to open the full deal view, or hit Share to forward directly.',
    dealCardId: '6',
    showForwardButton: true,
    stepLabel: 'Step 4 · Shareable deal card',
  },
]

// ─── Voice Note Script ────────────────────────────────────────────────────────

const VOICE_TRANSCRIPT =
  'Quick note — just met the Prism Data founder, really impressive product. David Tisch is on the cap table. Want to track this space.'

const VOICE_RESPONSE =
  "Logged. I added Prism Data to your watchlist — they raised a $12M Seed from BoxGroup (David Tisch) last quarter. Tisch has been active in fintech data infra: Prism Data + Loop Commerce in 60 days. Want me to surface more context on the BoxGroup fintech thesis, or pull the Prism Data deal card?"

// ─── AI Responses (free chat) ─────────────────────────────────────────────────

const AI_RESPONSES: Record<string, string> = {
  default:
    'Here are the latest deals from your followed investors. Sequoia has been particularly active — 3 new investments including Arch AI and Flux Infrastructure. Want me to send deal cards for any of these?',
  sequoia:
    "Sequoia has led 3 deals in the last 7 days: Arch AI ($28M Series A), Cipher Security ($22M Series A), and Flux Infrastructure ($42M Series A). Their thesis is clustering around AI infrastructure and developer tools. Want the full breakdown?",
  boxgroup:
    "BoxGroup has been active at seed — Prism Data ($12M), Loop Commerce ($4.5M). David Tisch's pattern here is early-stage consumer and fintech infrastructure. Want more context on either company?",
  'arch ai':
    "Arch AI is building LLM infrastructure for coding workflows — think post-Copilot, where the AI doesn't just complete code but understands the full codebase architecture. Sequoia led their $28M Series A. I can generate a full analysis or share the deal card.",
  'prism data':
    "Prism Data raised a $12M Seed from BoxGroup. They're building financial data infrastructure for BNPL and embedded lending — the rails that companies like Klarna need to do real-time underwriting. David Tisch is lead investor.",
  veritas:
    "Veritas AI landed a $45M Series A from a16z. They're automating compliance workflows for banks and hedge funds — a $270B annual market still largely manual. Sarah Chen led the round.",
}

function getAIResponse(query: string): string {
  const q = query.toLowerCase()
  for (const [key, response] of Object.entries(AI_RESPONSES)) {
    if (q.includes(key)) return response
  }
  return AI_RESPONSES.default
}

function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// ─── Components ──────────────────────────────────────────────────────────────

function DealCardMsg({
  dealId,
  showForwardButton,
  onForward,
}: {
  dealId: string
  showForwardButton?: boolean
  onForward?: () => void
}) {
  const deal = SEED_DEALS.find((d) => d.id === dealId) ?? SEED_DEALS[0]
  return (
    <div className="flex items-end gap-2">
      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
        <Zap className="w-3 h-3 text-white" />
      </div>
      <div className="max-w-[230px]">
        <Link href={`/share/${deal.id}`} className="block" target="_blank">
          <div className="rounded-2xl rounded-bl-sm bg-zinc-800 border border-zinc-700/50 overflow-hidden hover:border-indigo-700/50 transition-colors">
            <div className="h-0.5 bg-gradient-to-r from-indigo-600 to-purple-600" />
            <div className="p-3">
              <p className="text-xs font-bold text-white mb-0.5">{deal.company_name}</p>
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-sm font-bold text-white">{deal.amount_raised_display}</span>
                <span className="text-[10px] text-indigo-400 font-medium">
                  {getDealTypeLabel(deal.deal_type)}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-tight">
                {deal.ai_summary.slice(0, 90)}...
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-zinc-600">{deal.lead_investors[0]}</span>
                <span className="text-[10px] text-indigo-400 flex items-center gap-0.5">
                  View <ChevronRight className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>
          </div>
        </Link>
        {showForwardButton && onForward && (
          <button
            onClick={onForward}
            className="mt-1.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-indigo-600/20 border border-indigo-600/30 text-xs text-indigo-300 hover:bg-indigo-600/30 transition-colors font-medium"
          >
            <Share2 className="w-3 h-3" />
            Forward to group chat
          </button>
        )}
      </div>
    </div>
  )
}

function MessageBubble({
  message,
  onForward,
}: {
  message: Message
  onForward?: () => void
}) {
  if (message.type === 'system') {
    return (
      <div className="text-center">
        <span className="text-[11px] text-zinc-600">{message.text}</span>
      </div>
    )
  }

  if (message.type === 'deal_card') {
    return (
      <DealCardMsg
        dealId={message.dealId!}
        showForwardButton={message.showForwardButton}
        onForward={onForward}
      />
    )
  }

  if (message.type === 'forward_confirm') {
    return (
      <div className="flex items-center justify-center gap-2 py-1.5 px-3 rounded-xl bg-emerald-950/60 border border-emerald-800/40">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-xs text-emerald-300 font-medium">Forwarded to LP Group Chat</span>
      </div>
    )
  }

  if (message.type === 'recipient_join') {
    return (
      <div className="rounded-xl border border-indigo-800/40 bg-indigo-950/40 p-3 text-center">
        <Users className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
        <p className="text-xs text-indigo-300 font-medium">Recipient opened your share link</p>
        <p className="text-[10px] text-zinc-500 mt-0.5">They followed Michael Park and set up daily briefings</p>
        <Link
          href="/share/6"
          target="_blank"
          className="mt-2 inline-flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300"
        >
          See their view <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    )
  }

  if (message.type === 'sent') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[200px] bg-indigo-600 rounded-2xl rounded-br-sm px-3 py-2">
          <p className="text-sm text-white leading-snug">{message.text}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-end gap-2">
      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
        <Zap className="w-3 h-3 text-white" />
      </div>
      <div className="max-w-[220px] bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2">
        <p className="text-sm text-zinc-200 leading-snug">{message.text}</p>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function IMessageDemo() {
  const [tab, setTab] = useState<'story' | 'voice'>('story')
  const [messages, setMessages] = useState<Message[]>(MORNING_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [storyStep, setStoryStep] = useState(0) // which scripted step we're on (0 = initial)
  const [forwardedDealId, setForwardedDealId] = useState<string | null>(null)
  // Voice note state
  const [voiceState, setVoiceState] = useState<'idle' | 'recording' | 'transcribing' | 'done'>('idle')
  const [voiceMessages, setVoiceMessages] = useState<Message[]>([
    { id: 'vsys-1', type: 'system', text: 'Voice Note Mode' },
    {
      id: 'vnex-1',
      type: 'received',
      sender: 'Nexus',
      text: 'Tap the mic to leave a voice note. I\'ll transcribe it and surface relevant deals and connections.',
      time: '7:14 AM',
    },
  ])
  const [voiceIsTyping, setVoiceIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const voiceBottomRef = useRef<HTMLDivElement>(null)
  const { track } = useAnalytics()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    voiceBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [voiceMessages, voiceIsTyping])

  useEffect(() => {
    track('imessage_demo_viewed', { tab })
  }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps

  function pushMessages(toAdd: Message[], delay = 1200) {
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setMessages((prev) => [...prev, ...toAdd])
    }, delay)
  }

  function handleSend() {
    const text = input.trim()
    if (!text) return
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      type: 'sent',
      text,
      time: now(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    pushMessages([
      {
        id: `nex-${Date.now()}`,
        type: 'received',
        sender: 'Nexus',
        text: getAIResponse(text),
        time: now(),
      },
    ])
  }

  function handleStoryChip(step: (typeof STORY_STEPS)[number]) {
    track('story_chip_tapped', { step: step.id })
    const sentMsg: Message = {
      id: `user-${Date.now()}`,
      type: 'sent',
      text: step.sentText,
      time: now(),
    }
    setMessages((prev) => [...prev, sentMsg])
    setIsTyping(true)

    const responseMessages: Message[] = []
    if (step.response) {
      responseMessages.push({
        id: `nex-${Date.now()}-r`,
        type: 'received',
        sender: 'Nexus',
        text: step.response,
        time: now(),
      })
    }
    if (step.dealCardId) {
      responseMessages.push({
        id: `card-${step.dealCardId}-${Date.now()}`,
        type: 'deal_card',
        dealId: step.dealCardId,
        showForwardButton: step.showForwardButton,
        time: now(),
      })
    }

    setTimeout(() => {
      setIsTyping(false)
      setMessages((prev) => [...prev, ...responseMessages])
      setStoryStep((s) => s + 1)
    }, 1300)
  }

  function handleForward(dealId: string) {
    track('deal_forwarded', { dealId })
    setForwardedDealId(dealId)
    setMessages((prev) => [
      ...prev,
      { id: `fwd-${Date.now()}`, type: 'forward_confirm' },
    ])
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `nex-fwd-${Date.now()}`,
          type: 'received',
          sender: 'Nexus',
          text: "Sent to LP Group Chat. I'll notify you when anyone in the thread taps it.",
          time: now(),
        },
      ])
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { id: `rcpt-${Date.now()}`, type: 'recipient_join' },
        ])
        setStoryStep((s) => s + 1)
      }, 2000)
    }, 1200)
  }

  function handleVoiceNote() {
    if (voiceState !== 'idle') return
    setVoiceState('recording')
    track('voice_note_started')
    setTimeout(() => {
      setVoiceState('transcribing')
      setTimeout(() => {
        setVoiceState('done')
        setVoiceMessages((prev) => [
          ...prev,
          {
            id: `voice-sent-${Date.now()}`,
            type: 'sent',
            text: `🎙 "${VOICE_TRANSCRIPT}"`,
            time: now(),
          },
        ])
        setVoiceIsTyping(true)
        setTimeout(() => {
          setVoiceIsTyping(false)
          setVoiceMessages((prev) => [
            ...prev,
            {
              id: `voice-resp-${Date.now()}`,
              type: 'received',
              sender: 'Nexus',
              text: VOICE_RESPONSE,
              time: now(),
            },
            {
              id: `voice-card-${Date.now()}`,
              type: 'deal_card',
              dealId: '7', // Prism Data
              time: now(),
            },
          ])
        }, 1500)
      }, 1800)
    }, 2800)
  }

  function handleReset() {
    setMessages(MORNING_MESSAGES)
    setStoryStep(0)
    setForwardedDealId(null)
    setVoiceState('idle')
    setVoiceMessages([
      { id: 'vsys-1', type: 'system', text: 'Voice Note Mode' },
      {
        id: 'vnex-1',
        type: 'received',
        sender: 'Nexus',
        text: "Tap the mic to leave a voice note. I'll transcribe it and surface relevant deals and connections.",
        time: '7:14 AM',
      },
    ])
  }

  // Chips shown at current story position
  const nextStoryChips = STORY_STEPS.slice(storyStep, storyStep + 1)
  const showFreeChips = storyStep >= STORY_STEPS.length

  const currentMessages = tab === 'story' ? messages : voiceMessages
  const currentBottomRef = tab === 'story' ? bottomRef : voiceBottomRef
  const currentIsTyping = tab === 'story' ? isTyping : voiceIsTyping

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center py-6 px-4">
      {/* Page header */}
      <div className="w-full max-w-sm mb-5">
        <Link
          href="/feed"
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Today
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">iMessage Intelligence</h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              How Nexus fits into your existing workflow
            </p>
          </div>
          <span className="text-[10px] text-zinc-600 border border-zinc-800 rounded px-1.5 py-0.5 mt-1 shrink-0">
            SIMULATED DEMO
          </span>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 mt-4 bg-zinc-900/60 rounded-lg p-0.5">
          {([
            { value: 'story' as const, label: 'Morning Briefing', icon: MessageCircle },
            { value: 'voice' as const, label: 'Voice Note', icon: Mic },
          ]).map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all',
                tab === value
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300'
              )}
            >
              <Icon className="w-3 h-3" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* iPhone frame */}
      <div
        className="w-full max-w-sm bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-hidden flex flex-col"
        style={{ height: '640px' }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-xs text-zinc-400">
          <span className="font-semibold">9:41</span>
          <div className="w-24 h-5 bg-zinc-800 rounded-full" />
          <span className="font-semibold">●●●</span>
        </div>

        {/* iMessage header */}
        <div className="flex flex-col items-center py-2 border-b border-zinc-800/60">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-1">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-semibold text-zinc-100">Nexus</p>
          <p className="text-xs text-zinc-500">
            {tab === 'story' ? 'AI Deal Intelligence · 7-step demo' : 'Voice Note Mode'}
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {currentMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onForward={
                msg.type === 'deal_card' && msg.showForwardButton
                  ? () => handleForward(msg.dealId!)
                  : undefined
              }
            />
          ))}
          {currentIsTyping && (
            <div className="flex items-end gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
                <Zap className="w-3 h-3 text-white" />
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2">
                <div className="flex gap-1 items-center h-4">
                  {[0, 150, 300].map((delay) => (
                    <div
                      key={delay}
                      className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={currentBottomRef} />
        </div>

        {/* Voice recording indicator */}
        {tab === 'voice' && voiceState === 'recording' && (
          <div className="border-t border-zinc-800/60 px-4 py-2.5 flex items-center gap-3 bg-red-950/30">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-400 font-medium">Recording...</span>
          </div>
        )}
        {tab === 'voice' && voiceState === 'transcribing' && (
          <div className="border-t border-zinc-800/60 px-4 py-2.5 flex items-center gap-3 bg-zinc-900/60">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs text-amber-400 font-medium">Transcribing...</span>
          </div>
        )}

        {/* Compose */}
        {!(tab === 'voice' && voiceState !== 'idle') && (
          <div className="border-t border-zinc-800/60 p-3 flex items-center gap-2">
            {tab === 'voice' ? (
              <button
                onClick={handleVoiceNote}
                disabled={voiceState !== 'idle'}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium transition-all border',
                  voiceState === 'idle'
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white border-transparent'
                    : 'opacity-40 cursor-not-allowed bg-zinc-800 text-zinc-400 border-zinc-700'
                )}
              >
                <Mic className="w-4 h-4" />
                {voiceState === 'idle' ? 'Tap to record voice note' : 'Processing...'}
              </button>
            ) : (
              <>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about deals..."
                  className="flex-1 bg-zinc-800 rounded-full px-3 py-1.5 text-sm text-zinc-200 placeholder:text-zinc-600 outline-none border border-zinc-700 focus:border-indigo-700"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Story chips / next actions */}
      {tab === 'story' && (
        <div className="w-full max-w-sm mt-4 space-y-3">
          {nextStoryChips.length > 0 && (
            <div>
              <p className="text-[11px] text-zinc-600 mb-2 uppercase tracking-wider">
                {STORY_STEPS[storyStep]?.stepLabel ?? 'Continue the story'}
              </p>
              <div className="flex flex-wrap gap-2">
                {nextStoryChips.map((step) => (
                  <button
                    key={step.id}
                    onClick={() => handleStoryChip(step)}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-indigo-600/15 border border-indigo-600/30 text-indigo-300 hover:bg-indigo-600/25 transition-colors font-medium"
                  >
                    <ArrowRight className="w-3 h-3" />
                    {step.chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showFreeChips && (
            <div>
              <p className="text-[11px] text-zinc-600 mb-2">Ask anything:</p>
              <div className="flex flex-wrap gap-2">
                {['What did Sequoia invest in?', 'Tell me about Arch AI', 'BoxGroup activity'].map(
                  (prompt) => (
                    <button
                      key={prompt}
                      onClick={() => setInput(prompt)}
                      className="text-xs px-3 py-1.5 rounded-full border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition-colors"
                    >
                      {prompt}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <X className="w-3 h-3" />
            Reset demo
          </button>

          {/* Flow tracker */}
          <div className="pt-3 border-t border-zinc-800/60">
            <p className="text-[11px] text-zinc-600 mb-2 uppercase tracking-wider">Demo flow</p>
            <div className="space-y-1.5">
              {[
                'Morning briefing delivered',
                'Why it matters explained',
                'Context on request',
                'Shareable deal card',
                'Forward to group chat',
                'Recipient opens link',
                'Recipient activates Nexus',
              ].map((label, i) => {
                const done = i === 0 || i < storyStep + 1
                return (
                  <div key={label} className="flex items-center gap-2">
                    <div
                      className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        done ? 'bg-indigo-500' : 'bg-zinc-700'
                      )}
                    />
                    <span
                      className={cn('text-xs', done ? 'text-zinc-400' : 'text-zinc-700')}
                    >
                      {label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'voice' && voiceState === 'done' && (
        <div className="w-full max-w-sm mt-4">
          <button
            onClick={() => {
              setVoiceState('idle')
              setVoiceMessages([
                { id: 'vsys-1', type: 'system', text: 'Voice Note Mode' },
                {
                  id: 'vnex-1',
                  type: 'received',
                  sender: 'Nexus',
                  text: "Tap the mic to leave a voice note. I'll transcribe it and surface relevant deals and connections.",
                  time: '7:14 AM',
                },
              ])
            }}
            className="flex items-center gap-1.5 text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors"
          >
            <X className="w-3 h-3" />
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
