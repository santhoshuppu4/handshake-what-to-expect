// "What to expect": anonymous, structured check-ins from students who applied
// to the same role, rolled up into one summary.
//
// Choice: tap answers only, no free text. Free-text reviews need moderation
// (Handshake ran two-step moderation on Reviews before hiding them in 2024).
// Fixed options can't contain names, insults or interview questions copied
// word for word, so nothing needs reviewing before it's shown.

import type { Stage } from './types'

/** A summary is hidden until this many different students have answered. */
export const MIN_RESPONSES = 5

export const PLATFORMS = ['HackerRank', 'CodeSignal', 'Take-home project', 'Other'] as const
export const DURATIONS = ['Under 45 min', '45–90 min', 'Over 90 min'] as const
export const ROUNDS = ['1', '2', '3+'] as const
export const FORMATS = ['Live coding', 'Behavioral', 'Project deep-dive', 'System design'] as const
export const TOPICS = ['Arrays & strings', 'Graphs & trees', 'SQL', 'OOP design', 'ML basics', 'Debugging'] as const

export interface CheckInAnswers {
  platform?: string
  duration?: string
  rounds?: string
  formats?: string[]
  topics?: string[]
  heardBack?: boolean
}

export interface CheckIn {
  appId: string
  jobId: string
  stage: Stage
  answers: CheckInAnswers
  at: string
}

type Counts = Record<string, number>

/** Totals already collected from other (made-up) students. */
export interface InsightBase {
  jobId: string
  responses: number
  reachedAssessment: number
  reachedInterview: number
  offers: number
  heardBack: number
  weeksToDecision: [number, number]
  platforms: Counts
  durations: Counts
  rounds: Counts
  formats: Counts
  topics: Counts
  /** How many students answered each multi-select question (shares are out of these). */
  formatAnswerers: number
  topicAnswerers: number
}

export interface Share {
  label: string
  pct: number
}

export interface InsightView {
  responses: number
  shown: boolean
  needed: number
  youContributed: boolean
  funnel: { label: string; pct: number }[]
  heardBackPct: number
  weeksToDecision: [number, number]
  platform: Share | null
  duration: Share | null
  rounds: Share | null
  formats: Share[]
  topics: Share[]
}

function add(counts: Counts, key?: string) {
  if (key) counts[key] = (counts[key] ?? 0) + 1
}

function top(counts: Counts, n: number): Share[] {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total === 0) return []
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([label, c]) => ({ label, pct: Math.round((c / total) * 100) }))
}

/** For multi-select answers, a share is "% of students who mentioned it", so shares can add to more than 100. */
function topMulti(counts: Counts, answered: number, n: number): Share[] {
  if (answered === 0) return []
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([label, c]) => ({ label, pct: Math.min(100, Math.round((c / answered) * 100)) }))
}

const pct = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100))

export function buildInsight(base: InsightBase, checkins: CheckIn[], myAppIds: string[] = []): InsightView {
  const mine = checkins.filter((c) => c.jobId === base.jobId)
  const contributors = new Set(mine.map((c) => c.appId))

  const platforms = { ...base.platforms }
  const durations = { ...base.durations }
  const rounds = { ...base.rounds }
  const formats = { ...base.formats }
  const topics = { ...base.topics }
  let reachedAssessment = base.reachedAssessment
  let reachedInterview = base.reachedInterview
  let offers = base.offers
  let heardBack = base.heardBack

  // Count each student at most once per stage, even if they check in twice.
  const seen = new Set<string>()
  const heard = new Set<string>()
  // Topic shares are "% of students who answered the topics question".
  const topicAnswerers = new Set<string>()
  const formatAnswerers = new Set<string>()
  const topicsByApp = new Map<string, Set<string>>()
  for (const c of mine) {
    const key = `${c.appId}:${c.stage}`
    if (seen.has(key)) continue
    seen.add(key)
    if (c.stage === 'assessment') reachedAssessment++
    if (c.stage === 'interviewing') reachedInterview++
    if (c.stage === 'offer') offers++
    if (c.stage !== 'closed' || c.answers.heardBack) heard.add(c.appId)
    add(platforms, c.answers.platform)
    add(durations, c.answers.duration)
    add(rounds, c.answers.rounds)
    if (c.answers.formats?.length) formatAnswerers.add(c.appId)
    c.answers.formats?.forEach((f) => add(formats, f))
    if (c.answers.topics?.length) {
      topicAnswerers.add(c.appId)
      // A topic mentioned at both the OA and the interview counts once per student.
      const set = topicsByApp.get(c.appId) ?? new Set<string>()
      c.answers.topics.forEach((t) => set.add(t))
      topicsByApp.set(c.appId, set)
    }
  }
  topicsByApp.forEach((set) => set.forEach((t) => add(topics, t)))
  heardBack += heard.size

  const responses = base.responses + contributors.size
  const topicBase = base.topicAnswerers + topicAnswerers.size
  const formatBase = base.formatAnswerers + formatAnswerers.size

  return {
    responses,
    shown: responses >= MIN_RESPONSES,
    needed: Math.max(0, MIN_RESPONSES - responses),
    youContributed: myAppIds.some((id) => contributors.has(id)),
    funnel: [
      { label: 'Online assessment', pct: pct(reachedAssessment, responses) },
      { label: 'Interview', pct: pct(reachedInterview, responses) },
      { label: 'Offer', pct: pct(offers, responses) },
    ],
    heardBackPct: pct(heardBack, responses),
    weeksToDecision: base.weeksToDecision,
    platform: top(platforms, 1)[0] ?? null,
    duration: top(durations, 1)[0] ?? null,
    rounds: top(rounds, 1)[0] ?? null,
    formats: topMulti(formats, formatBase, 2),
    topics: topMulti(topics, topicBase, 3),
  }
}

/** Which questions to ask when a card lands in a stage. */
export function questionsFor(stage: Stage): ('platform' | 'duration' | 'topics' | 'rounds' | 'formats' | 'heardBack')[] {
  switch (stage) {
    case 'assessment':
      return ['platform', 'duration', 'topics']
    case 'interviewing':
      return ['rounds', 'formats', 'topics']
    case 'closed':
      return ['heardBack']
    case 'offer':
      return []
    default:
      return []
  }
}
