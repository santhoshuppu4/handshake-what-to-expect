// Application state: a reducer plus localStorage persistence.
//
// Choice: one versioned key in localStorage instead of a backend. The brief
// says not to connect to real data, and a reviewer should be able to click
// around, refresh, and see their changes stick. The version number lets a
// future schema change throw away old data cleanly instead of crashing.

import { useEffect, useReducer, useState } from 'react'
import { seedApplications } from '../data/seed'
import { todayISO } from './dates'
import { STAGE_LABEL, type Application, type Stage } from './types'

const KEY = 'hs-tracker-prototype'
const VERSION = 1

interface Saved {
  version: number
  applications: Application[]
}

export type Action =
  | { type: 'add'; app: Application }
  | { type: 'moveStage'; id: string; stage: Stage }
  | { type: 'setFollowUp'; id: string; followUpOn: string | null }
  | { type: 'setNotes'; id: string; notes: string }
  | { type: 'remove'; id: string }
  | { type: 'reset' }

export function reducer(state: Application[], action: Action): Application[] {
  const stamp = todayISO()
  switch (action.type) {
    case 'add':
      // Applying to the same posting twice replaces the old card instead of duplicating it.
      return [action.app, ...state.filter((a) => a.jobId !== action.app.jobId)]
    case 'moveStage':
      return state.map((a) =>
        a.id === action.id && a.stage !== action.stage
          ? {
              ...a,
              stage: action.stage,
              // Closing an application clears its reminder: nothing left to chase.
              followUpOn: action.stage === 'closed' ? null : a.followUpOn,
              history: [...a.history, { at: stamp, text: `Moved to ${STAGE_LABEL[action.stage]}` }],
            }
          : a,
      )
    case 'setFollowUp':
      return state.map((a) => (a.id === action.id ? { ...a, followUpOn: action.followUpOn } : a))
    case 'setNotes':
      return state.map((a) => (a.id === action.id ? { ...a, notes: action.notes } : a))
    case 'remove':
      return state.filter((a) => a.id !== action.id)
    case 'reset':
      return seedApplications()
  }
}

function load(): { apps: Application[]; ok: boolean } {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { apps: seedApplications(), ok: true }
    const parsed = JSON.parse(raw) as Saved
    if (parsed.version !== VERSION || !Array.isArray(parsed.applications)) {
      return { apps: seedApplications(), ok: true }
    }
    return { apps: parsed.applications, ok: true }
  } catch {
    // Private mode, storage disabled, or corrupted JSON: keep working in memory.
    return { apps: seedApplications(), ok: false }
  }
}

export function useApplications() {
  const [initial] = useState(load)
  const [apps, dispatch] = useReducer(reducer, initial.apps)
  const [storageOk, setStorageOk] = useState(initial.ok)

  useEffect(() => {
    try {
      const data: Saved = { version: VERSION, applications: apps }
      window.localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      setStorageOk(false)
    }
  }, [apps])

  return { apps, dispatch, storageOk }
}
