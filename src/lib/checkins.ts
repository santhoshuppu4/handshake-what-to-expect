// Check-ins live in their own versioned localStorage key, separate from
// applications, the way a real version would keep anonymous answers apart
// from a student's private Tracker data.
import { useCallback, useEffect, useState } from 'react'
import type { CheckIn } from './insights'

const KEY = 'hs-whattoexpect-checkins'
const VERSION = 1

interface Saved {
  version: number
  checkins: CheckIn[]
  askAgain: boolean
}

function load(): Saved {
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed = raw ? (JSON.parse(raw) as Saved) : null
    if (parsed && parsed.version === VERSION && Array.isArray(parsed.checkins)) return parsed
  } catch {
    /* fall through to defaults */
  }
  return { version: VERSION, checkins: [], askAgain: true }
}

export function useCheckins() {
  const [state, setState] = useState<Saved>(load)

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* the app-level banner already explains storage failures */
    }
  }, [state])

  const add = useCallback((c: CheckIn) => setState((s) => ({ ...s, checkins: [...s.checkins, c] })), [])
  const setAskAgain = useCallback((askAgain: boolean) => setState((s) => ({ ...s, askAgain })), [])
  const reset = useCallback(() => setState({ version: VERSION, checkins: [], askAgain: true }), [])
  const has = useCallback((appId: string, stage: string) => state.checkins.some((c) => c.appId === appId && c.stage === stage), [state.checkins])

  return { checkins: state.checkins, askAgain: state.askAgain, add, setAskAgain, reset, has }
}

export type CheckinsApi = ReturnType<typeof useCheckins>
