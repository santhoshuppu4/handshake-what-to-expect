import { useMemo, useState } from 'react'
import { Icon } from '../components/Icons'
import { Logo } from '../components/Shell'
import { useToast } from '../components/Toasts'
import { ApplyModal } from '../components/ApplyModal'
import { WhatToExpect } from '../components/WhatToExpect'
import type { CheckIn } from '../lib/insights'
import { JOBS } from '../data/seed'
import { parseApplyUrl, shortJobId } from '../lib/ats'
import { addDays, followUpLabel, formatLong, todayISO } from '../lib/dates'
import type { Action } from '../lib/store'
import { STAGE_LABEL, STAGES, type Application, type Job, type Stage } from '../lib/types'

type Step = 'idle' | 'asked' | 'modal' | 'tracking'

export function SearchPage({ apps, checkins, dispatch, goTracker }: { apps: Application[]; checkins: CheckIn[]; dispatch: (a: Action) => void; goTracker: () => void }) {
  const [selectedId, setSelectedId] = useState(JOBS[0].id)
  const job = JOBS.find((j) => j.id === selectedId)!

  return (
    <div className="search-page">
      <div className="filterbar">
        <label className="searchbox"><Icon.search /><input placeholder="Search within your filters" aria-label="Search jobs" /></label>
        <button className="pill-btn white">Campus collections <Icon.chevron width={14} height={14} /></button>
        <button className="pill-btn grey">Location <span className="num">1</span> <Icon.chevron width={14} height={14} /></button>
        <button className="pill-btn grey">Job type <span className="num">1</span> <Icon.chevron width={14} height={14} /></button>
        <button className="pill-btn grey"><Icon.filters width={14} height={14} /> Filters <span className="num">4</span></button>
        <button className="pill-btn white clear">Clear all</button>
      </div>
      <div className="shortcuts">
        <span className="muted">Shortcuts</span>
        {['🌱 No experience required', '🤫 Under 10 applicants', '☀️ Summer 2027 Internships', '🏫 On campus', '🌎 Open to US visa sponsorship'].map((c) => (
          <button key={c} className="shortcut">{c}</button>
        ))}
      </div>

      <div className="split">
        <section className="job-list" aria-label="Job results">
          <div className="list-head"><span>{JOBS.length} jobs found</span><span>Sort by <b>Most relevant</b> <Icon.chevron width={13} height={13} /></span></div>
          <div className="alerts-banner">
            <div><b>Get alerts for jobs like this</b><div>Update preferences</div></div>
            <span className="toggle" aria-hidden><span /></span>
          </div>
          {JOBS.map((j) => {
            const tracked = apps.some((a) => a.jobId === j.id)
            return (
              <button key={j.id} className={`job-card ${j.id === selectedId ? 'sel' : ''}`} onClick={() => setSelectedId(j.id)}>
                <Logo size={40} />
                <div className="job-card-body">
                  <div className="co">{j.company}</div>
                  <div className="ttl">{j.title}</div>
                  <div className="meta">{j.pay} · {j.type}</div>
                  <span className="chip sq">Campus collection</span>
                  <div className="meta small muted">{j.location} · {j.postedDaysAgo}d ago{tracked && <span className="applied-tag"> · Applied</span>}</div>
                </div>
                <span className="card-icons" aria-hidden><Icon.bookmark width={16} height={16} /><Icon.close width={16} height={16} /></span>
              </button>
            )
          })}
        </section>

        <JobDetail key={job.id} job={job} existing={apps.find((a) => a.jobId === job.id)} checkins={checkins} myAppIds={apps.map((a) => a.id)} dispatch={dispatch} goTracker={goTracker} />
      </div>
    </div>
  )
}

function JobDetail({ job, existing, checkins, myAppIds, dispatch, goTracker }: { job: Job; existing?: Application; checkins: CheckIn[]; myAppIds: string[]; dispatch: (a: Action) => void; goTracker: () => void }) {
  const toast = useToast()
  const [step, setStep] = useState<Step>(existing ? 'tracking' : 'idle')
  const info = useMemo(() => (job.applyMode === 'native' ? null : parseApplyUrl(job.applyUrl)), [job.applyMode, job.applyUrl])
  const native = job.applyMode === 'native'

  return (
    <article className="job-detail">
      <div className="emp">
        <Logo size={54} />
        <div><div className="emp-name">{job.company}</div><div className="emp-ind">{job.industry}</div></div>
      </div>
      <h1 className="job-title">{job.title}</h1>
      <p className="posted">Posted {job.postedDaysAgo} days ago · Apply by {job.applyBy}</p>

      {step === 'asked' && (
        <div className="banner blue">
          <Icon.question />
          <div className="banner-body">
            <b>Did you apply to this job?</b>
            <div>You started an application on the employer's website.</div>
            <a className="link" href="#" onClick={(e) => { e.preventDefault(); toast({ text: 'Sample link: this prototype does not open real employer sites.' }) }}>View application <Icon.external width={13} height={13} /></a>
          </div>
          <div className="banner-actions">
            <button className="btn white" onClick={() => { setStep('tracking'); toast({ text: 'Application confirmed.' }) }}>Yes</button>
            <button className="btn white" onClick={() => setStep('idle')}>No</button>
          </div>
        </div>
      )}

      {step === 'tracking' && (
        <>
          <div className="banner green">
            <Icon.check style={{ color: '#111' }} />
            <div className="banner-body">
              <b>Applied on {formatLong(existing?.appliedAt ?? todayISO())}</b>
              <div>{native || existing?.ats === 'Handshake' ? 'You applied on Handshake.' : "You told us you applied to this job on the employer's website."}</div>
            </div>
          </div>
          {existing ? (
            <TrackedSummary app={existing} goTracker={goTracker} />
          ) : (
            <TrackIt job={job} info={info} onSave={(app) => {
              dispatch({ type: 'add', app })
              toast({ text: 'Added to your Tracker.', action: { label: 'View', onClick: goTracker } })
            }} />
          )}
        </>
      )}

      <div className="actions">
        <button className="btn outline"><Icon.bookmark /> Save</button>
        <button className="btn outline">Share <Icon.chevron width={14} height={14} /></button>
        {native ? (
          <button className="btn primary" disabled={step !== 'idle'} onClick={() => setStep('modal')}>
            {step === 'tracking' ? 'Applied' : 'Apply'}
          </button>
        ) : (
          <button
            className="btn primary"
            disabled={step !== 'idle'}
            onClick={() => { setStep('asked'); toast({ text: `Opened ${info?.ats ?? 'the employer site'} in a new tab (simulated).` }) }}
          >
            <Icon.external width={14} height={14} /> Apply externally
          </button>
        )}
        <button className="btn outline"><Icon.doc width={14} height={14} /> Tailor resume</button>
        <button className="icon-btn more" aria-label="More options"><Icon.dots /></button>
      </div>

      <WhatToExpect jobId={job.id} checkins={checkins} myAppIds={myAppIds} />

      {step === 'modal' && (
        <ApplyModal
          job={job}
          checkins={checkins}
          myAppIds={myAppIds}
          onClose={() => setStep('idle')}
          onSubmit={() => {
            const today = todayISO()
            dispatch({
              type: 'add',
              app: {
                id: `app-${Date.now()}`,
                jobId: job.id,
                company: job.company,
                logo: job.logo,
                logoColor: job.logoColor,
                title: job.title,
                location: job.location.replace(/^(Hybrid|Onsite|Remote) · /, ''),
                applyUrl: job.applyUrl,
                ats: 'Handshake',
                externalJobId: null,
                stage: 'applied',
                appliedAt: today,
                followUpOn: addDays(today, 14),
                notes: '',
                history: [{ at: today, text: 'Applied on Handshake' }],
              },
            })
            setStep('tracking')
            toast({ text: 'Application submitted!', action: { label: 'View in Tracker', onClick: goTracker } })
          }}
        />
      )}

      <hr className="rule" />
      <h2 className="h2">At a glance</h2>
      <ul className="glance">
        <li><Icon.money /> <u>{job.pay}</u></li>
        <li><Icon.pin /> <u>{job.location}</u></li>
        <li><Icon.building /> <span>{job.type}<br /><small>Full-time · {job.dates}</small></span></li>
        <li><Icon.doc /> {job.workAuth}</li>
      </ul>
      <h2 className="h2">Job description</h2>
      {job.description.map((p, i) => <p key={i} className="desc">{p}</p>)}
    </article>
  )
}

function TrackIt({ job, info, onSave }: { job: Job; info: ReturnType<typeof parseApplyUrl>; onSave: (a: Application) => void }) {
  const [stage, setStage] = useState<Stage>('applied')
  const [followUp, setFollowUp] = useState(addDays(todayISO(), 7))
  const [notes, setNotes] = useState('')
  const today = todayISO()

  return (
    <section className="trackit" aria-label="Track this application">
      <div className="trackit-head">
        <b>Track it in your Tracker</b> <span className="new-pill">New</span>
        <p>Handshake can't see the employer's site, so add what you'll want to remember. Takes 10 seconds.</p>
      </div>
      <div className="detected">
        <span className="chip">Applied via <b>{info?.ats ?? 'Company site'}</b></span>
        {info?.jobId ? <span className="chip">Job ID <b>{shortJobId(info.jobId)}</b></span> : <span className="chip muted">No job ID in link</span>}
        <span className="chip muted">Detected from the apply link</span>
      </div>
      <div className="form-row">
        <label>Stage
          <select value={stage} onChange={(e) => setStage(e.target.value as Stage)}>
            {STAGES.filter((s) => s !== 'closed').map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
          </select>
        </label>
        <label>Follow up on
          <input type="date" value={followUp} min={today} onChange={(e) => setFollowUp(e.target.value)} />
        </label>
      </div>
      <div className="quick">
        {[3, 7, 14].map((d) => (
          <button key={d} type="button" className={`mini ${followUp === addDays(today, d) ? 'on' : ''}`} onClick={() => setFollowUp(addDays(today, d))}>{d} days</button>
        ))}
        <button type="button" className={`mini ${followUp === '' ? 'on' : ''}`} onClick={() => setFollowUp('')}>No reminder</button>
      </div>
      <label className="notes"><span className="label-line">Notes <span className="muted small">(optional)</span></span>
        <textarea rows={3} placeholder="e.g. Referred by alum, OA expected within a week, recruiter: made-up name" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <div className="trackit-actions">
        <button
          className="btn primary"
          onClick={() =>
            onSave({
              id: `app-${Date.now()}`,
              jobId: job.id,
              company: job.company,
              logo: job.logo,
              logoColor: job.logoColor,
              title: job.title,
              location: job.location.replace(/^(Hybrid|Onsite|Remote) · /, ''),
              applyUrl: job.applyUrl,
              ats: info?.ats ?? 'Company site',
              externalJobId: info?.jobId ?? null,
              stage,
              appliedAt: today,
              followUpOn: followUp || null,
              notes: notes.trim(),
              history: [{ at: today, text: `Applied on ${info?.ats ?? 'company site'}` }],
            })
          }
        >
          Save to Tracker
        </button>
        <span className="muted small">{followUp ? followUpLabel(followUp, today) : 'No reminder'}</span>
      </div>
    </section>
  )
}

function TrackedSummary({ app, goTracker }: { app: Application; goTracker: () => void }) {
  return (
    <section className="tracked">
      <span className="chip">In your Tracker · <b>{STAGE_LABEL[app.stage]}</b></span>
      <span className="chip">{app.ats}{app.externalJobId ? ` · ${shortJobId(app.externalJobId)}` : ''}</span>
      <span className="chip">{followUpLabel(app.followUpOn)}</span>
      <button className="link-btn" onClick={goTracker}>Open in Tracker →</button>
    </section>
  )
}
