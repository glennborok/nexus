'use client'

export const dynamic = 'force-dynamic'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, Send, ChevronRight, Zap } from 'lucide-react'
import { SEED_DEALS } from '@/lib/data/seed'
import { getDealTypeLabel } from '@/lib/utils/cn'

type MessageType = 'system' | 'received' | 'sent' | 'deal_card' | 'ai_response'

interface Message {
  id: string
  type: MessageType
  text?: string
  sender?: string
  time?: string
  dealId?: string
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 'morning-1',
    type: 'system',
    text: 'Today, 7:14 AM',
  },
  {
    id: 'nexus-1',
    type: 'received',
    sender: 'Nexus',
    text: "Good morning. Here's your daily deal briefing — 3 deals from investors you follow.",
    time: '7:14 AM',
  },
  {
    id: 'deal-1',
    type: 'deal_card',
    dealId: '6',
    time: '7:14 AM',
  },
  {
    id: 'deal-2',
    type: 'deal_card',
    dealId: '1',
    time: '7:14 AM',
  },
  {
    id: 'nexus-2',
    type: 'received',
    sender: 'Nexus',
    text: 'Reply with a deal name to get more details, or ask me anything about these rounds.',
    time: '7:14 AM',
  },
]

const AI_RESPONSES: Record<string, string> = {
  default:
    'Here are the latest deals from your followed investors. Sequoia has been particularly active this week — 3 new investments including Arch AI and Flux Infrastructure. Want me to send deal cards for any of these?',
  sequoia:
    "Sequoia has led 3 deals in the last 7 days: Arch AI ($28M Series A), Cipher Security ($22M Series A), and Flux Infrastructure ($42M Series A). Their thesis is clustering around AI infrastructure and developer tools. Want the full breakdown?",
  boxgroup:
    "BoxGroup has been active at pre-seed/seed — Prism Data ($12M), Loop Commerce ($4.5M). David Tisch's pattern here is early-stage consumer and fintech infrastructure. Want me to surface more context on either company?",
  'arch ai':
    "Arch AI is building LLM infrastructure for coding workflows — think post-Copilot, where the AI doesn't just complete code but understands the full codebase architecture. Sequoia led their $28M Series A. I can generate a full analysis or share the deal card.",
  archiai:
    "Arch AI is building LLM infrastructure for coding workflows — think post-Copilot, where the AI doesn't just complete code but understands the full codebase architecture. Sequoia led their $28M Series A. I can generate a full analysis or share the deal card.",
}

function getAIResponse(query: string): string {
  const q = query.toLowerCase()
  for (const [key, response] of Object.entries(AI_RESPONSES)) {
    if (q.includes(key)) return response
  }
  return AI_RESPONSES.default
}

export default function IMessageDemo() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend() {
    const text = input.trim()
    if (!text) return
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      type: 'sent',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setMessages((prev) => [
        ...prev,
        {
          id: `nexus-${Date.now()}`,
          type: 'ai_response',
          sender: 'Nexus',
          text: getAIResponse(text),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    }, 1200)
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center py-8 px-4">
      {/* Page header */}
      <div className="w-full max-w-sm mb-6">
        <Link
          href="/feed"
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to feed
        </Link>
        <h1 className="text-xl font-bold text-white">iMessage Intelligence Demo</h1>
        <p className="text-sm text-zinc-500 mt-1">
          See how Nexus delivers deal flow to your phone — no app required.
        </p>
      </div>

      {/* iPhone frame */}
      <div
        className="w-full max-w-sm bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-hidden"
        style={{ height: '680px', display: 'flex', flexDirection: 'column' }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-xs text-zinc-400">
          <span className="font-semibold">9:41</span>
          <div className="w-24 h-5 bg-zinc-800 rounded-full" />
          <span>●●●</span>
        </div>

        {/* iMessage header */}
        <div className="flex flex-col items-center py-2 border-b border-zinc-800/60">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mb-1">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-semibold text-zinc-100">Nexus</p>
          <p className="text-xs text-zinc-500">AI Deal Intelligence · nexus.so</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isTyping && (
            <div className="flex items-end gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
                <Zap className="w-3 h-3 text-white" />
              </div>
              <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-3 py-2">
                <div className="flex gap-1 items-center h-4">
                  <div
                    className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce"
                    style={{ animationDelay: '0ms' }}
                  />
                  <div
                    className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <div
                    className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Compose area */}
        <div className="border-t border-zinc-800/60 p-3 flex items-center gap-2">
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
        </div>
      </div>

      {/* Prompt chips */}
      <div className="w-full max-w-sm mt-4">
        <p className="text-xs text-zinc-600 mb-2">Try asking:</p>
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
    </div>
  )
}

function MessageBubble({ message }: { message: Message }) {
  if (message.type === 'system') {
    return (
      <div className="text-center">
        <span className="text-[11px] text-zinc-600">{message.text}</span>
      </div>
    )
  }

  if (message.type === 'deal_card') {
    const deal = SEED_DEALS.find((d) => d.id === message.dealId) ?? SEED_DEALS[0]
    return (
      <div className="flex items-end gap-2">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
          <Zap className="w-3 h-3 text-white" />
        </div>
        <Link href={`/share/${deal.id}`} className="block max-w-[220px]">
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
