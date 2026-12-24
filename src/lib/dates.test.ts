import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, followUpLabel, followUpState } from './dates'

describe('dates', () => {
  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('counts whole days', () => {
    expect(daysBetween('2026-12-23', '2026-12-30')).toBe(7)
    expect(daysBetween('2026-12-23', '2026-12-20')).toBe(-3)
  })

  it('classifies follow-ups', () => {
    const today = '2026-12-23'
    expect(followUpState(null, today)).toBe('none')
    expect(followUpState('2026-12-20', today)).toBe('overdue')
    expect(followUpState('2026-12-23', today)).toBe('today')
    expect(followUpState('2026-12-25', today)).toBe('soon')
    expect(followUpState('2027-01-10', today)).toBe('later')
  })

  it('writes readable labels', () => {
    const today = '2026-12-23'
    expect(followUpLabel('2026-12-20', today)).toBe('Follow-up 3 days overdue')
    expect(followUpLabel('2026-12-24', today)).toBe('Follow up tomorrow')
    expect(followUpLabel('2026-12-30', today)).toBe('Follow up in 7 days')
  })
})
