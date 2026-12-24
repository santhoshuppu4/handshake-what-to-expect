import { describe, expect, it } from 'vitest'
import { buildInsight, MIN_RESPONSES, questionsFor, type CheckIn, type InsightBase } from './insights'

const base: InsightBase = {
  jobId: 'j',
  responses: 10,
  reachedAssessment: 6,
  reachedInterview: 3,
  offers: 1,
  heardBack: 8,
  weeksToDecision: [3, 5],
  platforms: { CodeSignal: 4, HackerRank: 2 },
  durations: { '45–90 min': 6 },
  rounds: { '2': 3 },
  formats: { 'Live coding': 3 },
  topics: { SQL: 2, 'Arrays & strings': 5 },
  formatAnswerers: 3,
  topicAnswerers: 6,
}

const ci = (over: Partial<CheckIn>): CheckIn => ({ appId: 'a1', jobId: 'j', stage: 'assessment', answers: {}, at: '2026-12-24', ...over })

describe('buildInsight', () => {
  it('turns totals into percentages', () => {
    const v = buildInsight(base, [])
    expect(v.funnel.map((f) => f.pct)).toEqual([60, 30, 10])
    expect(v.heardBackPct).toBe(80)
    expect(v.platform).toEqual({ label: 'CodeSignal', pct: 67 })
    expect(v.topics[0]).toEqual({ label: 'Arrays & strings', pct: 83 })
  })

  it('hides the summary below the privacy threshold', () => {
    const v = buildInsight({ ...base, responses: MIN_RESPONSES - 2 }, [])
    expect(v.shown).toBe(false)
    expect(v.needed).toBe(2)
  })

  it('adds a new check-in and marks it as yours', () => {
    const v = buildInsight(base, [ci({ answers: { platform: 'HackerRank', topics: ['SQL'] } })], ['a1'])
    expect(v.responses).toBe(11)
    expect(v.youContributed).toBe(true)
    expect(v.funnel[0].pct).toBe(64) // 7 of 11
  })

  it('counts one student once per stage and once per topic', () => {
    const twice = [
      ci({ answers: { topics: ['SQL'] } }),
      ci({ answers: { topics: ['SQL'] } }),
      ci({ stage: 'interviewing', answers: { topics: ['SQL'], formats: ['Behavioral'] } }),
    ]
    const v = buildInsight(base, twice)
    expect(v.responses).toBe(11)
    expect(v.funnel[0].pct).toBe(64) // assessment counted once
    expect(v.funnel[1].pct).toBe(36) // 4 of 11 reached interview
    const sql = v.topics.find((t) => t.label === 'SQL')!
    expect(sql.pct).toBe(43) // 3 of 7 topic answerers, not 5
  })

  it('ignores check-ins for other jobs', () => {
    const v = buildInsight(base, [ci({ jobId: 'other' })], ['a1'])
    expect(v.responses).toBe(10)
    expect(v.youContributed).toBe(false)
  })

  it('a closed application only counts as "heard back" when the student says so', () => {
    expect(buildInsight(base, [ci({ stage: 'closed', answers: { heardBack: false } })]).heardBackPct).toBe(73) // 8 of 11
    expect(buildInsight(base, [ci({ stage: 'closed', answers: { heardBack: true } })]).heardBackPct).toBe(82) // 9 of 11
  })

  it('asks different questions per stage', () => {
    expect(questionsFor('assessment')).toContain('platform')
    expect(questionsFor('interviewing')).toContain('rounds')
    expect(questionsFor('closed')).toEqual(['heardBack'])
    expect(questionsFor('applied')).toEqual([])
  })
})
