import { useEffect, useState } from 'react'
import { DURATIONS, FORMATS, PLATFORMS, questionsFor, ROUNDS, TOPICS, type CheckInAnswers } from '../lib/insights'
import { STAGE_LABEL, type Application, type Stage } from '../lib/types'
import { Icon } from './Icons'

interface Props {
  app: Application
  stage: Stage
  onSubmit: (answers: CheckInAnswers) => void
  onSkip: (dontAskAgain: boolean) => void
}

const TITLE: Partial<Record<Stage, string>> = {
  assessment: 'Nice, you got an assessment!',
  interviewing: 'Interviews, congrats!',
  offer: 'Hired, congrats! 🎉',
  closed: 'Sorry this one didn\'t work out.',
}

/** The 10-second check-in that feeds "What to expect". */
export function CheckInSheet({ app, stage, onSubmit, onSkip }: Props) {
  const qs = questionsFor(stage)
  const [a, setA] = useState<CheckInAnswers>({})
  const [dontAsk, setDontAsk] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onSkip(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onSkip])

  const one = (key: 'platform' | 'duration' | 'rounds', options: readonly string[], label: string) => (
    <fieldset className="q">
      <legend>{label}</legend>
      <div className="opts">
        {options.map((o) => (
          <button key={o} type="button" className={`opt ${a[key] === o ? 'on' : ''}`} aria-pressed={a[key] === o} onClick={() => setA((s) => ({ ...s, [key]: s[key] === o ? undefined : o }))}>{o}</button>
        ))}
      </div>
    </fieldset>
  )
  const many = (key: 'formats' | 'topics', options: readonly string[], label: string) => (
    <fieldset className="q">
      <legend>{label} <span className="muted small">pick any</span></legend>
      <div className="opts">
        {options.map((o) => {
          const on = a[key]?.includes(o) ?? false
          return (
            <button key={o} type="button" className={`opt ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setA((s) => ({ ...s, [key]: on ? (s[key] ?? []).filter((x) => x !== o) : [...(s[key] ?? []), o] }))}>{o}</button>
          )
        })}
      </div>
    </fieldset>
  )

  const answered = Object.values(a).some((x) => (Array.isArray(x) ? x.length > 0 : x !== undefined))

  return (
    <>
      <div className="scrim" onClick={() => onSkip(false)} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="ci-title">
        <div className="sheet-head">
          <div>
            <h2 id="ci-title">{TITLE[stage] ?? 'Quick check-in'}</h2>
            <p className="muted small">{app.company} · moved to {STAGE_LABEL[stage]}</p>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={() => onSkip(false)}><Icon.close /></button>
        </div>

        <p className="sheet-lede">
          {stage === 'offer'
            ? 'Share that this one led to an offer? We use your dates to estimate how long decisions take. That\'s it.'
            : 'Help the next student know what\'s coming. Takes about 10 seconds.'}
        </p>

        {qs.includes('platform') && one('platform', PLATFORMS, 'Which platform?')}
        {qs.includes('duration') && one('duration', DURATIONS, 'How long was it?')}
        {qs.includes('rounds') && one('rounds', ROUNDS, 'How many rounds so far?')}
        {qs.includes('formats') && many('formats', FORMATS, 'What kind of interviews?')}
        {qs.includes('topics') && many('topics', TOPICS, 'What came up?')}
        {qs.includes('heardBack') && (
          <fieldset className="q">
            <legend>Did the employer tell you?</legend>
            <div className="opts">
              <button type="button" className={`opt ${a.heardBack === true ? 'on' : ''}`} aria-pressed={a.heardBack === true} onClick={() => setA({ heardBack: true })}>Yes, I got a decision</button>
              <button type="button" className={`opt ${a.heardBack === false ? 'on' : ''}`} aria-pressed={a.heardBack === false} onClick={() => setA({ heardBack: false })}>No, it went quiet</button>
            </div>
          </fieldset>
        )}

        <p className="privacy"><Icon.checkOutline width={13} height={13} /> Anonymous. Your name, school, notes and job ID are never shared, and a role only shows results once 5+ students have answered.</p>

        <div className="sheet-actions">
          <label className="dont-ask"><input type="checkbox" checked={dontAsk} onChange={(e) => setDontAsk(e.target.checked)} /> Don't ask me again</label>
          <button className="btn outline" onClick={() => onSkip(dontAsk)}>Skip</button>
          <button className="btn primary" disabled={stage !== 'offer' && !answered} onClick={() => onSubmit(a)}>Share anonymously</button>
        </div>
      </div>
    </>
  )
}
