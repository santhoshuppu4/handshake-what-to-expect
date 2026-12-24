import { useState } from 'react'
import { baseFor } from '../data/insights'
import { buildInsight, MIN_RESPONSES, type CheckIn } from '../lib/insights'
import { Icon } from './Icons'

interface Props {
  jobId: string
  checkins: CheckIn[]
  myAppIds: string[]
  variant?: 'full' | 'compact'
}

/** The "What to expect" card: job page (full), apply popup and Tracker drawer (compact). */
export function WhatToExpect({ jobId, checkins, myAppIds, variant = 'full' }: Props) {
  const [why, setWhy] = useState(false)
  const base = baseFor(jobId)
  if (!base) return null
  const v = buildInsight(base, checkins, myAppIds)

  if (!v.shown) {
    return (
      <section className={`wte ${variant}`} aria-label="What to expect">
        <header className="wte-head">
          <b>What to expect</b> <span className="new-pill">New</span>
        </header>
        <div className="wte-empty">
          <div className="meter" aria-hidden><span style={{ width: `${(v.responses / MIN_RESPONSES) * 100}%` }} /></div>
          <p>
            <b>{v.responses} of {MIN_RESPONSES}</b> students have shared how this one went. We show the summary once {MIN_RESPONSES} have, so no one can be picked out.
          </p>
          <p className="muted small">Apply and check in from your Tracker to help the next student.</p>
        </div>
      </section>
    )
  }

  if (variant === 'compact') {
    return (
      <section className="wte compact" aria-label="What to expect">
        <header className="wte-head"><b>What to expect</b><span className="muted small">from {v.responses} students</span></header>
        <ul className="wte-lines">
          <li><b>{v.heardBackPct}%</b> heard back, usually in {v.weeksToDecision[0]}–{v.weeksToDecision[1]} weeks</li>
          {v.platform && v.funnel[0].pct > 0 && <li>Most got a <b>{v.platform.label}</b> assessment first{v.duration ? ` (${v.duration.label})` : ''}</li>}
          {v.rounds && <li>Interviews: usually <b>{v.rounds.label} {v.rounds.label === '1' ? 'round' : 'rounds'}</b>{v.formats.length ? `, ${v.formats.map((f) => f.label.toLowerCase()).join(' + ')}` : ''}</li>}
          {v.topics.length > 0 && <li>Common topics: {v.topics.map((t) => t.label).join(', ')}</li>}
        </ul>
      </section>
    )
  }

  return (
    <section className="wte full" aria-label="What to expect">
      <header className="wte-head">
        <div>
          <b>What to expect</b> <span className="new-pill">New</span>
          <div className="muted small">From {v.responses} students who applied in the last 12 months{v.youContributed && <> · <span className="you">including you</span></>}</div>
        </div>
        <button className="icon-btn" aria-expanded={why} aria-label="Where this comes from" onClick={() => setWhy((w) => !w)}><Icon.question width={14} height={14} /></button>
      </header>
      {why && (
        <p className="wte-why">
          Students answer 2–3 tap questions when they move an application forward in their Tracker. Answers are anonymous, there's no free text, and a role only shows a summary once {MIN_RESPONSES}+ students have answered.
        </p>
      )}

      <div className="wte-funnel" role="list" aria-label="How far applicants got">
        <div className="step" role="listitem"><span className="step-label">Applied</span><span className="bar"><span style={{ width: '100%' }} /></span><span className="step-pct">100%</span></div>
        {v.funnel.map((f) => (
          <div key={f.label} className="step" role="listitem">
            <span className="step-label">{f.label}</span>
            <span className="bar"><span style={{ width: `${Math.max(f.pct, 2)}%` }} /></span>
            <span className="step-pct">{f.pct}%</span>
          </div>
        ))}
      </div>

      <div className="wte-grid">
        <div>
          <div className="k">Heard back</div>
          <div className="v">{v.heardBackPct}%</div>
          <div className="s">usually in {v.weeksToDecision[0]}–{v.weeksToDecision[1]} weeks</div>
        </div>
        {v.platform && (
          <div>
            <div className="k">Assessment</div>
            <div className="v">{v.platform.label}</div>
            <div className="s">{v.platform.pct}% of reports{v.duration ? ` · ${v.duration.label}` : ''}</div>
          </div>
        )}
        {v.rounds && (
          <div>
            <div className="k">Interviews</div>
            <div className="v">{v.rounds.label} {v.rounds.label === '1' ? 'round' : 'rounds'}</div>
            <div className="s">{v.formats.map((f) => f.label.toLowerCase()).join(' + ') || 'format not shared yet'}</div>
          </div>
        )}
      </div>

      {v.topics.length > 0 && (
        <div className="wte-topics">
          <span className="k">Common topics</span>
          <div className="chips">
            {v.topics.map((t) => <span key={t.label} className="chip">{t.label} <b>{t.pct}%</b></span>)}
          </div>
        </div>
      )}
    </section>
  )
}
