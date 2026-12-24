import type { AtsName } from './ats'

// Board stages. Handshake's Tracker today has Saved / Applied / Interviewing /
// Hired / Declined; for external applications it never moves past Applied.
// "Online assessment" is added because it's the step most CS applications hit
// first, and "Closed" covers rejections, withdrawals and postings that went quiet.
export const STAGES = ['applied', 'assessment', 'interviewing', 'offer', 'closed'] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABEL: Record<Stage, string> = {
  applied: 'Applied',
  assessment: 'Online assessment',
  interviewing: 'Interviewing',
  offer: 'Hired',
  closed: 'Declined',
}

export interface Job {
  id: string
  company: string
  industry: string
  logo: string // two-letter monogram, all logos are made up
  logoColor: string
  title: string
  pay: string
  location: string
  type: string
  dates: string
  postedDaysAgo: number
  applyBy: string
  applyMode: 'native' | 'external' // native = apply inside Handshake
  applyUrl: string // made-up link, parsed to show the ATS + job ID
  workAuth: string
  description: string[]
}

export interface HistoryEntry {
  at: string // ISO timestamp
  text: string
}

export interface Application {
  id: string
  jobId: string // our Job.id
  company: string
  logo: string
  logoColor: string
  title: string
  location: string
  applyUrl: string
  ats: AtsName
  externalJobId: string | null
  stage: Stage
  appliedAt: string // ISO date
  followUpOn: string | null // ISO date (YYYY-MM-DD)
  notes: string
  history: HistoryEntry[]
}
