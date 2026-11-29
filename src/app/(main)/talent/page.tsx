'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Search,
  Users,
  Star,
  CheckCircle2,
  Sparkles,
  Filter,
  MapPin,
  Briefcase,
  Code2,
  AtSign,
  ChevronRight,
  Mic,
  TrendingUp,
  MessageSquare,
  Plus,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import { SEED_TALENT } from '@/lib/data/seed'

const SKILLS_FILTER = ['All', 'ML/AI', 'Full Stack', 'iOS/Android', 'DevOps', 'Data', 'Design', 'Product']
const ROLE_FILTER = ['All', 'Engineer', 'Founder', 'Designer', 'PM', 'Investor', 'Advisor']

export default function TalentPage() {
  const [search, setSearch] = useState('')
  const [selectedSkill, setSelectedSkill] = useState('All')
  const [openToWorkOnly, setOpenToWorkOnly] = useState(false)

  const filtered = SEED_TALENT.filter((p) => {
    const matchSearch =
      !search ||
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.headline.toLowerCase().includes(search.toLowerCase())
    const matchWork = !openToWorkOnly || p.open_to_work
    return matchSearch && matchWork
  })

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Talent</h1>
          <p className="text-sm text-zinc-500">
            Discover, vouch for, and connect with exceptional tech talent
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/onboarding/voice">
            <Button variant="outline">
              <Mic className="w-4 h-4" />
              Create Profile
            </Button>
          </Link>
          <Button>
            <Sparkles className="w-4 h-4" />
            AI People Search
          </Button>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex gap-3 mb-5">
        <div className="flex-1">
          <Input
            icon={<Search className="w-4 h-4" />}
            placeholder="Search by name, skill, company, or describe the person you're looking for..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4" />
          Filters
        </Button>
        <button
          onClick={() => setOpenToWorkOnly(!openToWorkOnly)}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium border transition-all',
            openToWorkOnly
              ? 'bg-emerald-900/30 border-emerald-700/40 text-emerald-300'
              : 'border-zinc-800 text-zinc-500 hover:text-zinc-300'
          )}
        >
          Open to work
        </button>
      </div>

      {/* Skill filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {SKILLS_FILTER.map((skill) => (
          <button
            key={skill}
            onClick={() => setSelectedSkill(skill)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all',
              selectedSkill === skill
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                : 'border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
            )}
          >
            {skill}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Talent list */}
        <div className="col-span-2 space-y-4">
          {filtered.map((person) => (
            <Card key={person.id} hover>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="relative shrink-0">
                    <Avatar
                      src={person.avatar_url}
                      alt={person.full_name}
                      size="lg"
                      fallback={person.full_name.slice(0, 2)}
                    />
                    {person.verified && (
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </div>
                    )}
                    {person.open_to_work && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-zinc-950" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-white">{person.full_name}</h3>
                          {person.featured && (
                            <span className="text-xs bg-amber-900/40 text-amber-300 border border-amber-700/30 px-1.5 py-0.5 rounded-full">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-zinc-400 mt-0.5">{person.headline}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-zinc-600">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {person.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {person.vouch_count} vouches
                          </span>
                          {person.open_to_work && (
                            <span className="text-emerald-400 font-medium">Open to work</span>
                          )}
                        </div>
                      </div>
                      <Link href={`/talent/${person.id}`}>
                        <Button size="sm" variant="outline">
                          View
                          <ChevronRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </div>

                    {/* AI Bio snippet */}
                    <p className="text-sm text-zinc-500 mt-2 leading-relaxed line-clamp-2">
                      {person.ai_bio}
                    </p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {person.skills.slice(0, 5).map((skill) => (
                        <Badge
                          key={skill.name}
                          size="sm"
                          variant={skill.level === 'expert' ? 'default' : 'outline'}
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </div>

                    {/* AI Insight */}
                    {person.ai_insights[0] && (
                      <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-indigo-950/20 border border-indigo-900/30">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-zinc-500">{person.ai_insights[0]}</p>
                      </div>
                    )}

                    {/* Vouch preview */}
                    {person.vouches.length > 0 && (
                      <div className="mt-3 p-2.5 rounded-lg bg-zinc-900/50 border border-zinc-800/60">
                        <div className="flex items-center gap-2 mb-1">
                          <Avatar
                            src={person.vouches[0].voucher_avatar}
                            size="xs"
                            fallback={person.vouches[0].voucher_name.slice(0, 2)}
                          />
                          <span className="text-xs text-zinc-400 font-medium">
                            {person.vouches[0].voucher_name}
                          </span>
                          <span className="text-xs text-zinc-600">{person.vouches[0].voucher_title}</span>
                        </div>
                        <p className="text-xs text-zinc-500 italic line-clamp-2">
                          "{person.vouches[0].content}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-16 text-zinc-600">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No talent matches your search</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Voice onboarding CTA */}
          <Card className="border-indigo-800/40 bg-indigo-950/20">
            <CardContent className="p-4">
              <div className="w-10 h-10 rounded-full bg-indigo-600/20 flex items-center justify-center mb-3">
                <Mic className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-white text-sm mb-1">Create Your Profile</h3>
              <p className="text-xs text-zinc-500 mb-3">
                Our AI agent builds your profile through a quick 3-minute voice conversation. No resume needed.
              </p>
              <Link href="/onboarding/voice">
                <Button size="sm" className="w-full">
                  Start Voice Onboarding
                  <Mic className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Trending talent */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-zinc-500" />
                <h3 className="font-semibold text-sm text-white">Trending Profiles</h3>
              </div>
              <div className="space-y-3">
                {SEED_TALENT.slice(0, 3).map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-600 w-4">{i + 1}</span>
                    <Avatar src={p.avatar_url} size="xs" fallback={p.full_name.slice(0, 2)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-zinc-300 truncate">{p.full_name}</p>
                      <p className="text-xs text-zinc-600 truncate">{p.headline.split('→')[0]}</p>
                    </div>
                    <span className="text-xs text-zinc-600">{p.vouch_count}v</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Vouch reminder */}
          <Card className="border-emerald-800/30 bg-emerald-950/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-white">Vouch Someone</span>
              </div>
              <p className="text-xs text-zinc-500 mb-3">
                Know a great engineer, founder, or operator? Vouch for them and boost their visibility.
              </p>
              <Button size="sm" variant="outline" className="w-full">
                <Plus className="w-3.5 h-3.5" />
                Write a Vouch
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
