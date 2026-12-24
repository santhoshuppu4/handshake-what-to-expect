import { useEffect, useMemo, useState, type DragEvent } from 'react'
import { CheckInSheet } from '../components/CheckInSheet'
import { Icon } from '../components/Icons'
import { WhatToExpect } from '../components/WhatToExpect'
import type { CheckinsApi } from '../lib/checkins'
import { Logo } from '../components/Shell'
import { useToast } from '../components/Toasts'
import { shortJobId } from '../lib/ats'
import { followUpLabel, followUpState, formatLong, formatShort, todayISO } from '../lib/dates'
import { buildFollowUpIcs, downloadIcs } from '../lib/ics'
import type { Action } from '../lib/store'
import { STAGE_LABEL, STAGES, type Application, type Stage } from '../lib/types'

type Tab = 'all' | 'saved' | Stage
type View = 'board' | 'table'

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'saved', label: 'Saved' },
  ...STAGES.map((s) => ({ key: s as Tab, label: STAGE_LABEL[s] })),
]

function matches(a: Application, q: string): boolean {
  if (!q) return true
  const needle = q.toLowerCase()
  // Job ID is searchable on purpose: recruiters email "JR113941", not the title.
  return [a.company, a.title, a.location, a.ats, a.externalJobId ?? '', a.notes].some((f) => f.toLowerCase().includes(needle))
}

type Move = (id: string, stage: Stage) => void

export function TrackerPage({ apps, dispatch, goSearch, ci }: { apps: Application[]; dispatch: (a: Action) => void; goSearch: () => void; ci: CheckinsApi }) {
  const toast = useToast()
  const [ask, setAsk] = useState<{ appId: string; stage: Stage } | null>(null)
  // Every stage change goes through here, so the check-in shows up the moment
  // the student has something new to share, whichever control they used.
  const move: Move = (id, stage) => {
    const app = apps.find((a) => a.id === id)
    if (!app || app.stage === stage) return
    dispatch({ type: 'moveStage', id, stage })
    if (stage !== 'applied' && ci.askAgain && !ci.has(id, stage)) setAsk({ appId: id, stage })
    else toast({ text: `${app.company} moved to ${STAGE_LABEL[stage]}.` })
  }
  const helped = new Set(ci.checkins.map((c) => c.jobId)).size
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('all')
  // Table first, like the real Tracker; the board is an extra view.
  const [view, setView] = useState<View>('table')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  // A short skeleton so the loading state is visible; a real version would be waiting on the API.
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450)
    return () => clearTimeout(t)
  }, [])

  const filtered = useMemo(() => (tab === 'saved' ? [] : apps.filter((a) => (tab === 'all' || a.stage === tab) && matches(a, q))), [apps, tab, q])
  const open = apps.find((a) => a.id === openId) ?? null

  return (
    <div className="tracker-page">
      <div className="tracker-head">
        <div>
          <h1>Tracker</h1>
          <span className="muted">{apps.length} total</span>
          {helped > 0 && <span className="helped">You've helped students at {helped} {helped === 1 ? 'employer' : 'employers'}</span>}
        </div>
        <div className="view-toggle" role="group" aria-label="View">
          <button className={view === 'board' ? 'on' : ''} aria-pressed={view === 'board'} onClick={() => setView('board')}><Icon.board width={14} height={14} /> Board</button>
          <button className={view === 'table' ? 'on' : ''} aria-pressed={view === 'table'} onClick={() => setView('table')}><Icon.table width={14} height={14} /> Table</button>
        </div>
      </div>

      <div className="tracker-tools">
        <label className="searchbox"><Icon.search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, role or job ID" aria-label="Search tracker" /></label>
        <button className="pill-btn grey"><Icon.filters /> Filters</button>
      </div>

      <div className="tracker-tabs" role="tablist">
        {TABS.map((t) => {
          const n = t.key === 'all' ? apps.length : t.key === 'saved' ? 0 : apps.filter((a) => a.stage === t.key).length
          return (
            <button key={t.key} role="tab" aria-selected={tab === t.key} className={tab === t.key ? 'on' : ''} onClick={() => setTab(t.key)}>
              {t.label} <span className="tab-n">{n}</span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <Skeleton />
      ) : apps.length === 0 ? (
        <Empty
          title="Nothing tracked yet"
          body="When you click Apply externally and confirm you applied, the job lands here with its job ID and a follow-up date."
          action={<button className="btn primary" onClick={goSearch}>Find jobs</button>}
        />
      ) : filtered.length === 0 ? (
        <Empty title={tab === 'saved' ? 'No saved jobs yet' : 'No matches'} body={tab === 'saved' ? 'Jobs you save show up here.' : q ? `Nothing matches “${q}”. Try a company or role.` : 'No applications in this stage yet.'} action={<button className="btn outline" onClick={() => { setQ(''); setTab('all') }}>Clear search</button>} />
      ) : view === 'board' ? (
        <Board apps={filtered} stages={tab === 'all' || tab === 'saved' ? [...STAGES] : [tab]} move={move} onOpen={setOpenId} />
      ) : (
        <Table apps={filtered} onOpen={setOpenId} move={move} />
      )}

      {open && <Drawer app={open} dispatch={dispatch} move={move} ci={ci} onClose={() => setOpenId(null)} />}

      {ask && (() => {
        const app = apps.find((a) => a.id === ask.appId)
        if (!app) return null
        return (
          <CheckInSheet
            app={app}
            stage={ask.stage}
            onSkip={(dontAsk) => { if (dontAsk) ci.setAskAgain(false); setAsk(null) }}
            onSubmit={(answers) => {
              ci.add({ appId: app.id, jobId: app.jobId, stage: ask.stage, answers, at: todayISO() })
              setAsk(null)
              toast({ text: `Thanks! Shared anonymously for students applying to ${app.company}.` })
            }}
          />
        )
      })()}
    </div>
  )
}

function FollowBadge({ date }: { date: string | null }) {
  const s = followUpState(date)
  if (s === 'none') return <span className="fu fu-none">No follow-up</span>
  return <span className={`fu fu-${s}`}>{followUpLabel(date)}</span>
}

function Board({ apps, stages, move, onOpen }: { apps: Application[]; stages: Stage[]; move: Move; onOpen: (id: string) => void }) {
  const [over, setOver] = useState<Stage | null>(null)

  function drop(e: DragEvent, stage: Stage) {
    e.preventDefault()
    setOver(null)
    const id = e.dataTransfer.getData('text/plain')
    const app = apps.find((a) => a.id === id)
    if (app && app.stage !== stage) move(id, stage)
  }

  return (
    <div className="board">
      {stages.map((stage) => {
        const col = apps.filter((a) => a.stage === stage)
        return (
          <section
            key={stage}
            className={`col ${over === stage ? 'over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(stage) }}
            onDragLeave={() => setOver((s) => (s === stage ? null : s))}
            onDrop={(e) => drop(e, stage)}
            aria-label={`${STAGE_LABEL[stage]} column`}
          >
            <header className="col-head"><span className={`dot-stage s-${stage}`} />{STAGE_LABEL[stage]} <span className="tab-n">{col.length}</span></header>
            {col.length === 0 && <div className="col-empty">Drag a card here</div>}
            {col.map((a) => (
              <article
                key={a.id}
                className="kcard"
                draggable
                onDragStart={(e) => { e.dataTransfer.setData('text/plain', a.id); e.dataTransfer.effectAllowed = 'move' }}
              >
                <button className="kcard-main" onClick={() => onOpen(a.id)} aria-label={`Open ${a.company} ${a.title}`}>
                  <div className="kcard-top">
                    <Logo size={29} />
                    <div>
                      <div className="co">{a.company}</div>
                      <div className="ttl">{a.title}</div>
                    </div>
                  </div>
                  <div className="kcard-chips">
                    <span className="chip sm">{a.ats}</span>
                    {a.externalJobId && <span className="chip sm mono">{shortJobId(a.externalJobId)}</span>}
                  </div>
                  {a.notes && <p className="kcard-note">{a.notes}</p>}
                </button>
                {/* Keyboard and touch users can't drag, so every card also has a select. */}
                <label className="move">
                  <span className="sr">Move {a.company} to</span>
                  <select value={a.stage} onChange={(e) => move(a.id, e.target.value as Stage)}>
                    {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                  </select>
                </label>
              </article>
            ))}
          </section>
        )
      })}
    </div>
  )
}

function Table({ apps, onOpen, move }: { apps: Application[]; onOpen: (id: string) => void; move: Move }) {
  return (
    <div className="table-wrap">
      <table className="ttable">
        <thead>
          <tr><th>Company</th><th>Role</th><th>Date updated</th><th>Location</th><th>Status</th></tr>
        </thead>
        <tbody>
          {apps.map((a) => (
            <tr key={a.id} onClick={() => onOpen(a.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(a.id)}>
              <td><span className="cell-co"><Logo size={29} /><span>{a.company}<span className="cell-sub">{a.title}</span></span></span></td>
              <td className="cell-role">{a.title}</td>
              <td>{formatShort(a.history.at(-1)?.at ?? a.appliedAt)}</td>
              <td>{a.location}</td>
              <td onClick={(e) => e.stopPropagation()}>
                {/* The status pill doubles as the stage picker: one tap, and the check-in follows. */}
                <label className={`status-pick s-${a.stage}`}>
                  <span className="sr">Status for {a.company}</span>
                  <select value={a.stage} onChange={(e) => move(a.id, e.target.value as Stage)}>
                    {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                  </select>
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Drawer({ app, dispatch, move, ci, onClose }: { app: Application; dispatch: (a: Action) => void; move: Move; ci: CheckinsApi; onClose: () => void }) {
  const toast = useToast()
  const [notes, setNotes] = useState(app.notes)
  const [saved, setSaved] = useState(true)

  // Autosave notes half a second after typing stops.
  useEffect(() => {
    if (notes === app.notes) return
    setSaved(false)
    const t = setTimeout(() => { dispatch({ type: 'setNotes', id: app.id, notes }); setSaved(true) }, 500)
    return () => clearTimeout(t)
  }, [notes, app.id, app.notes, dispatch])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`${app.company} application`}>
        <div className="drawer-head">
          <Logo size={42} />
          <div className="grow">
            <div className="co">{app.company}</div>
            <h2>{app.title}</h2>
            <div className="muted small">{app.location} · Applied {formatLong(app.appliedAt)}</div>
          </div>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><Icon.close /></button>
        </div>

        <div className="drawer-chips">
          <span className="chip">Applied via <b>{app.ats}</b></span>
          {app.externalJobId && <span className="chip mono" title={app.externalJobId}>Job ID <b>{app.externalJobId}</b></span>}
          <a className="chip link" href="#" onClick={(e) => { e.preventDefault(); toast({ text: 'Sample link: this prototype does not open real employer sites.' }) }}>
            View application <Icon.external width={11} height={11} />
          </a>
        </div>

        <div className="form-row">
          <label>Stage
            <select value={app.stage} onChange={(e) => move(app.id, e.target.value as Stage)}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select>
          </label>
          <label>Follow up on
            <input type="date" value={app.followUpOn ?? ''} onChange={(e) => dispatch({ type: 'setFollowUp', id: app.id, followUpOn: e.target.value || null })} />
          </label>
        </div>
        <div className="drawer-fu">
          <FollowBadge date={app.followUpOn} />
          <button
            className="btn outline sm"
            disabled={!app.followUpOn}
            onClick={() => {
              if (!app.followUpOn) return
              downloadIcs(
                `follow-up-${app.company.toLowerCase().replace(/\W+/g, '-')}.ics`,
                buildFollowUpIcs({
                  title: app.title,
                  company: app.company,
                  dateISO: app.followUpOn,
                  details: `${app.ats}${app.externalJobId ? ` job ${app.externalJobId}` : ''}. ${app.notes}`.trim(),
                  uid: app.id,
                }),
              )
              toast({ text: 'Calendar file downloaded.' })
            }}
          >
            <Icon.calendar width={13} height={13} /> Add to calendar
          </button>
          {app.followUpOn && <button className="link-btn" onClick={() => dispatch({ type: 'setFollowUp', id: app.id, followUpOn: null })}>Clear</button>}
        </div>

        <label className="notes"><span className="label-line">Notes <span className="muted small">{saved ? 'Saved' : 'Saving…'}</span></span>
          <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Recruiter, OA deadline, referral, questions to ask…" />
        </label>

        <WhatToExpect jobId={app.jobId} checkins={ci.checkins} myAppIds={[app.id]} variant="compact" />

        <h3 className="h3">History</h3>
        <ol className="timeline">
          {[...app.history].reverse().map((h, i) => (
            <li key={i}><span className="tl-dot" /><span>{h.text}</span><span className="muted small">{formatShort(h.at)}</span></li>
          ))}
        </ol>

        <button className="link-btn danger" onClick={() => { dispatch({ type: 'remove', id: app.id }); onClose(); toast({ text: `Removed ${app.company} from your Tracker.` }) }}>
          Remove from Tracker
        </button>
      </aside>
    </>
  )
}

function Skeleton() {
  return (
    <div className="board" aria-busy="true" aria-label="Loading tracker">
      {[0, 1, 2].map((c) => (
        <section key={c} className="col">
          <div className="sk sk-head" />
          {[0, 1].map((r) => <div key={r} className="sk sk-card" />)}
        </section>
      ))}
    </div>
  )
}

function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-art" aria-hidden><Icon.board width={32} height={32} /></div>
      <h2>{title}</h2>
      <p>{body}</p>
      {action}
    </div>
  )
}
