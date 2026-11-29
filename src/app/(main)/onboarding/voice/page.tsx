'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Volume2,
  Bot,
  User,
  Keyboard,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import type { AgentMessage } from '@/lib/types'

type InputMode = 'voice' | 'text'

const INTRO_MESSAGE = `Hey! I'm your Nexus profile agent. I'm going to ask you a few questions to build the richest possible profile — the kind that makes investors, recruiters, and collaborators actually reach out.

This'll take about 3 minutes. I'll ask you to tell me about what you've built, what problems you care about, and what you're looking for. Ready?

What's your name, and in one sentence — what do you do?`

export default function VoiceOnboardingPage() {
  const router = useRouter()
  const [messages, setMessages] = useState<AgentMessage[]>([
    {
      role: 'assistant',
      content: INTRO_MESSAGE,
      timestamp: new Date().toISOString(),
    },
  ])
  const [inputMode, setInputMode] = useState<InputMode>('text')
  const [textInput, setTextInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [profileData, setProfileData] = useState<Record<string, unknown> | null>(null)
  const [interimTranscript, setInterimTranscript] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)
  const sessionIdRef = useRef<string>(Math.random().toString(36).slice(2))

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, interimTranscript])

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setInputMode('text')
      return
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    const recognition = new SR()
    recognitionRef.current = recognition

    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript
        } else {
          interim += event.results[i][0].transcript
        }
      }
      if (final) {
        setTextInput((prev) => prev + final)
        setInterimTranscript('')
      } else {
        setInterimTranscript(interim)
      }
    }

    recognition.onerror = () => {
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
    setIsListening(true)
  }, [])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setInterimTranscript('')
  }, [])

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return

    const userMessage: AgentMessage = {
      role: 'user',
      content: content.trim(),
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setTextInput('')
    setInterimTranscript('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agents/talent-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          messages: [...messages, userMessage],
          userInput: content.trim(),
        }),
      })

      const data = await response.json()

      const assistantMessage: AgentMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      if (data.completed && data.profileData) {
        setProfileData(data.profileData)
        setCompleted(true)
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "I had trouble processing that — could you try again?",
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [messages, isLoading])

  const handleSubmit = () => {
    const content = textInput + interimTranscript
    if (isListening) stopListening()
    sendMessage(content)
  }

  if (completed && profileData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Your profile is ready</h1>
          <p className="text-zinc-400">
            Here's what our AI built from our conversation. You can refine it after.
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {profileData.headline ? (
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">Headline</p>
              <p className="text-white font-medium">{String(profileData.headline)}</p>
            </div>
          ) : null}
          {profileData.ai_bio ? (
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">AI-Generated Bio</p>
              <p className="text-zinc-300 text-sm leading-relaxed">{String(profileData.ai_bio)}</p>
            </div>
          ) : null}
          {Array.isArray(profileData.ai_strengths) && profileData.ai_strengths.length > 0 && (
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Your Strengths</p>
              <div className="flex flex-wrap gap-2">
                {(profileData.ai_strengths as string[]).map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full bg-indigo-600/20 text-indigo-300 text-sm border border-indigo-600/20"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          {Array.isArray(profileData.skills) && profileData.skills.length > 0 && (
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {(profileData.skills as Array<{ name: string; level: string }>).map((s) => (
                  <span
                    key={s.name}
                    className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300 text-xs"
                  >
                    {s.name}
                    <span className="text-zinc-600 ml-1">· {s.level}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button
            size="lg"
            className="flex-1"
            onClick={() => router.push('/talent/me')}
          >
            View My Profile
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.push('/talent/me/edit')}>
            Refine
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-white">Nexus Profile Agent</h1>
          <p className="text-xs text-zinc-500">Building your profile through conversation</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setInputMode(inputMode === 'voice' ? 'text' : 'voice')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {inputMode === 'voice' ? (
              <><Keyboard className="w-3.5 h-3.5" /> Switch to text</>
            ) : (
              <><Mic className="w-3.5 h-3.5" /> Switch to voice</>
            )}
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="flex gap-1.5 mb-5">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              messages.filter((m) => m.role === 'user').length >= step
                ? 'bg-indigo-500'
                : 'bg-zinc-800'
            )}
          />
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.map((message, i) => (
          <div
            key={i}
            className={cn(
              'flex gap-3 animate-slide-up',
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            {message.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div
              className={cn(
                'max-w-sm rounded-2xl px-4 py-3 text-sm leading-relaxed',
                message.role === 'assistant'
                  ? 'bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-tl-sm'
                  : 'bg-indigo-600 text-white rounded-tr-sm'
              )}
            >
              {message.content}
            </div>
            {message.role === 'user' && (
              <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-zinc-300" />
              </div>
            )}
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
              <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 rounded-full bg-zinc-600 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-zinc-800/60 pt-4">
        {inputMode === 'voice' ? (
          <div className="text-center">
            {/* Voice visualizer */}
            {isListening && (
              <div className="flex items-end justify-center gap-1 h-8 mb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-indigo-500 rounded-full voice-bar"
                    style={{ height: '4px' }}
                  />
                ))}
              </div>
            )}

            {interimTranscript && (
              <p className="text-sm text-zinc-500 italic mb-3">"{interimTranscript}"</p>
            )}
            {textInput && !isListening && (
              <p className="text-sm text-zinc-300 mb-3">"{textInput}"</p>
            )}

            <div className="flex gap-3 justify-center">
              {!isListening ? (
                <button
                  onClick={startListening}
                  className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
                >
                  <Mic className="w-6 h-6 text-white" />
                </button>
              ) : (
                <button
                  onClick={stopListening}
                  className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center transition-all animate-pulse"
                >
                  <MicOff className="w-6 h-6 text-white" />
                </button>
              )}
              {(textInput || interimTranscript) && !isListening && (
                <Button size="lg" onClick={handleSubmit}>
                  <Send className="w-4 h-4" />
                  Send
                </Button>
              )}
            </div>
            <p className="text-xs text-zinc-600 mt-3">
              {isListening ? 'Listening... tap to stop' : 'Tap mic to speak'}
            </p>
          </div>
        ) : (
          <div className="flex gap-3">
            <Input
              placeholder="Type your response..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
              className="text-base"
            />
            <Button
              onClick={handleSubmit}
              disabled={!textInput.trim() || isLoading}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
