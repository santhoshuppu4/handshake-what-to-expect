import { describe, expect, it } from 'vitest'
import { seedApplications } from '../data/seed'
import { reducer } from './store'

describe('reducer', () => {
  it('moves a card and records it in history', () => {
    const apps = seedApplications()
    const target = apps.find((a) => a.stage === 'applied')!
    const next = reducer(apps, { type: 'moveStage', id: target.id, stage: 'interviewing' })
    const moved = next.find((a) => a.id === target.id)!
    expect(moved.stage).toBe('interviewing')
    expect(moved.history.at(-1)?.text).toBe('Moved to Interviewing')
  })

  it('clears the follow-up when an application is closed', () => {
    const apps = seedApplications()
    const target = apps.find((a) => a.followUpOn !== null && a.stage !== 'closed')!
    const next = reducer(apps, { type: 'moveStage', id: target.id, stage: 'closed' })
    expect(next.find((a) => a.id === target.id)!.followUpOn).toBeNull()
  })

  it('does nothing when dropped back in the same column', () => {
    const apps = seedApplications()
    const target = apps[0]
    const next = reducer(apps, { type: 'moveStage', id: target.id, stage: target.stage })
    expect(next.find((a) => a.id === target.id)!.history.length).toBe(target.history.length)
  })

  it('replaces instead of duplicating when the same posting is added twice', () => {
    const apps = seedApplications()
    const copy = { ...apps[0], id: 'new-id', notes: 'second time' }
    const next = reducer(apps, { type: 'add', app: copy })
    expect(next.filter((a) => a.jobId === apps[0].jobId)).toHaveLength(1)
    expect(next[0].notes).toBe('second time')
  })
})
