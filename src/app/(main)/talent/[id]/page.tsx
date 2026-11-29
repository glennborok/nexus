'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  MapPin,
  Globe,
  Code2,
  AtSign,
  Link2,
  CheckCircle2,
  Star,
  Sparkles,
  MessageSquare,
  UserPlus,
  Share2,
  Edit3,
  Plus,
  ExternalLink,
  ChevronRight,
  Calendar,
  Zap,
  TrendingUp,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils/cn'
import { SEED_TALENT } from '@/lib/data/seed'

const SKILL_LEVEL_COLORS = {
  expert: 'bg-indigo-600/20 text-indigo-300 border-indigo-600/30',
  intermediate: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  beginner: 'bg-zinc-900 text-zinc-500 border-zinc-800',
}

export default function TalentProfilePage() {
  const person = SEED_TALENT[0]
  const [showVouchModal, setShowVouchModal] = useState(false)
  const [vouchText, setVouchText] = useState('')

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href="/talent"
        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        All Talent
      </Link>

      {/* Cover + Avatar */}
      <div className="relative mb-6">
        <div className="h-32 rounded-xl bg-gradient-to-r from-zinc-900 via-indigo-950/40 to-purple-950/30 border border-zinc-800" />
        <div className="absolute -bottom-6 left-5">
          <div className="relative">
            <Avatar
              src={person.avatar_url}
              alt={person.full_name}
              size="xl"
              className="ring-4 ring-zinc-950"
              fallback={person.full_name.slice(0, 2)}
            />
            {person.verified && (
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-blue-500 border-2 border-zinc-950 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            {person.open_to_work && (
              <div className="absolute top-0 right-0 w-4 h-4 rounded-full bg-emerald-400 border-2 border-zinc-950" />
            )}
          </div>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="sm" variant="outline">
            <Share2 className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" onClick={() => setShowVouchModal(true)}>
            <Star className="w-3.5 h-3.5" />
            Vouch
          </Button>
          <Button size="sm">
            <UserPlus className="w-3.5 h-3.5" />
            Connect
          </Button>
        </div>
      </div>

      {/* Identity */}
      <div className="mt-8 mb-6">
        <h1 className="text-2xl font-bold text-white mb-0.5">{person.full_name}</h1>
        <p className="text-zinc-400 mb-2">{person.headline}</p>
        <div className="flex items-center gap-4 text-sm text-zinc-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {person.location}
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <Star className="w-3.5 h-3.5" />
            {person.vouch_count} vouches
          </span>
          {person.open_to_work && (
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Open to work
            </span>
          )}
          {person.compensation_range && (
            <span className="text-zinc-600">{person.compensation_range}</span>
          )}
        </div>
        <div className="flex gap-3 mt-3">
          {person.website && <a href={person.website} className="text-zinc-500 hover:text-zinc-300"><Globe className="w-4 h-4" /></a>}
          {person.github && <a href={`https://github.com/${person.github}`} className="text-zinc-500 hover:text-zinc-300"><Code2 className="w-4 h-4" /></a>}
          {person.twitter && <a href={`https://twitter.com/${person.twitter}`} className="text-zinc-500 hover:text-zinc-300"><AtSign className="w-4 h-4" /></a>}
          {person.linkedin && <a href={person.linkedin} className="text-zinc-500 hover:text-zinc-300"><Link2 className="w-4 h-4" /></a>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main */}
        <div className="col-span-2 space-y-5">
          {/* AI Bio */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">About</h2>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{person.ai_bio}</p>

              {/* AI Strengths */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                  Key Strengths
                </p>
                <div className="flex flex-wrap gap-2">
                  {person.ai_strengths.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full bg-indigo-600/15 text-indigo-300 text-xs border border-indigo-600/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Experience */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-zinc-500" />
                Experience
              </h2>
              <div className="space-y-5">
                {person.experience.map((exp) => (
                  <div key={exp.id} className="flex gap-4">
                    <Avatar size="sm" fallback={exp.company.slice(0, 2)} />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-white">{exp.role}</h3>
                          <p className="text-sm text-zinc-500">{exp.company}</p>
                        </div>
                        <span className="text-xs text-zinc-600">
                          {exp.start_date} – {exp.current ? 'Present' : exp.end_date}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 mt-1 leading-relaxed">{exp.description}</p>
                      {exp.ai_impact_summary && (
                        <div className="mt-2 flex items-start gap-2 p-2 rounded-lg bg-emerald-950/20 border border-emerald-900/30">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <p className="text-xs text-zinc-500">{exp.ai_impact_summary}</p>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {exp.tags.map((tag) => (
                          <Badge key={tag} size="sm" variant="outline">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Projects */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-4">Projects</h2>
              <div className="grid grid-cols-1 gap-4">
                {person.projects.map((project) => (
                  <div
                    key={project.id}
                    className="p-4 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-white">{project.name}</h3>
                      {project.url && (
                        <a href={project.url} className="text-zinc-600 hover:text-zinc-400">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-zinc-500 mb-2">{project.description}</p>
                    <p className="text-xs text-emerald-400 mb-2">{project.impact}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech_stack.map((tech) => (
                        <Badge key={tech} size="sm" variant="outline">{tech}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Vouches */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  Vouches
                  <span className="text-sm text-zinc-600 font-normal">({person.vouch_count})</span>
                </h2>
                <Button size="sm" onClick={() => setShowVouchModal(true)}>
                  <Plus className="w-3.5 h-3.5" />
                  Add Vouch
                </Button>
              </div>

              <div className="space-y-4">
                {person.vouches.map((vouch) => (
                  <div key={vouch.id} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar size="sm" fallback={vouch.voucher_name.slice(0, 2)} />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-zinc-200">{vouch.voucher_name}</p>
                          {vouch.verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                          )}
                        </div>
                        <p className="text-xs text-zinc-500">{vouch.voucher_title}</p>
                        <p className="text-xs text-zinc-600">{vouch.relationship}</p>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 italic leading-relaxed">"{vouch.content}"</p>
                  </div>
                ))}
              </div>

              {/* Vouch modal */}
              {showVouchModal && (
                <div className="mt-4 p-4 rounded-xl border border-zinc-700 bg-zinc-900">
                  <h3 className="text-sm font-semibold text-white mb-3">Write a Vouch</h3>
                  <textarea
                    value={vouchText}
                    onChange={(e) => setVouchText(e.target.value)}
                    placeholder={`What makes ${person.full_name} exceptional? Be specific — the most useful vouches reference concrete situations.`}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-300 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                    rows={4}
                  />
                  <div className="flex justify-end gap-2 mt-3">
                    <Button size="sm" variant="ghost" onClick={() => setShowVouchModal(false)}>
                      Cancel
                    </Button>
                    <Button size="sm" disabled={!vouchText.trim()}>
                      Publish Vouch
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Quick actions */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <Button size="sm" className="w-full">
                <MessageSquare className="w-3.5 h-3.5" />
                Message
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                <UserPlus className="w-3.5 h-3.5" />
                Request Intro
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                <Star className="w-3.5 h-3.5" />
                Vouch
              </Button>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Skills</h3>
              <div className="space-y-1.5">
                {person.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded border',
                          SKILL_LEVEL_COLORS[skill.level]
                        )}
                      >
                        {skill.name}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-600">{skill.endorsed_count} ✓</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Looking for */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Looking For</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-zinc-600 mb-1.5">Roles</p>
                  <div className="flex flex-wrap gap-1">
                    {person.desired_roles.map((r) => (
                      <Badge key={r} size="sm" variant="success">{r}</Badge>
                    ))}
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-xs text-zinc-600 mb-1.5">Sectors</p>
                  <div className="flex flex-wrap gap-1">
                    {person.desired_sectors.map((s) => (
                      <Badge key={s} size="sm" variant="outline">{s}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Education</h3>
              {person.education.map((edu) => (
                <div key={edu.id}>
                  <p className="text-sm text-zinc-300">{edu.institution}</p>
                  <p className="text-xs text-zinc-500">{edu.degree} · {edu.field}</p>
                  <p className="text-xs text-zinc-600">{edu.start_year}–{edu.end_year}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Profile completeness */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-white">Profile Score</h3>
                <span className="text-sm font-bold text-indigo-400">{person.profile_completeness}%</span>
              </div>
              <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-full"
                  style={{ width: `${person.profile_completeness}%` }}
                />
              </div>
              <p className="text-xs text-zinc-600 mt-2">
                {person.voice_onboarded ? '✓ Voice onboarded' : 'Complete voice onboarding for 20+ points'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
