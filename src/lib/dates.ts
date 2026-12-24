// Small date helpers. Follow-up dates are plain calendar days (YYYY-MM-DD) in
// the viewer's local time zone, so "due today" means today where you are.

export function todayISO(now: Date = new Date()): string {
  return toISODate(now)
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return toISODate(new Date(y, m - 1, d + days))
}

export function daysBetween(fromISO: string, toISO: string): number {
  const [y1, m1, d1] = fromISO.split('-').map(Number)
  const [y2, m2, d2] = toISO.split('-').map(Number)
  const a = Date.UTC(y1, m1 - 1, d1)
  const b = Date.UTC(y2, m2 - 1, d2)
  return Math.round((b - a) / 86_400_000)
}

export type FollowUpState = 'none' | 'overdue' | 'today' | 'soon' | 'later'

export function followUpState(followUpOn: string | null, today: string = todayISO()): FollowUpState {
  if (!followUpOn) return 'none'
  const diff = daysBetween(today, followUpOn)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  if (diff <= 3) return 'soon'
  return 'later'
}

export function followUpLabel(followUpOn: string | null, today: string = todayISO()): string {
  if (!followUpOn) return 'No follow-up set'
  const diff = daysBetween(today, followUpOn)
  if (diff < -1) return `Follow-up ${-diff} days overdue`
  if (diff === -1) return 'Follow-up 1 day overdue'
  if (diff === 0) return 'Follow up today'
  if (diff === 1) return 'Follow up tomorrow'
  return `Follow up in ${diff} days`
}

export function formatShort(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return `${m}/${String(d).padStart(2, '0')}/${String(y).slice(2)}`
}

export function formatLong(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
