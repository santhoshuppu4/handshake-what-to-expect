import { useEffect, useState } from 'react'
import type { CheckIn } from '../lib/insights'
import type { Job } from '../lib/types'
import { Icon } from './Icons'
import { WhatToExpect } from './WhatToExpect'

/** Copy of Handshake's in-app apply popup, plus a short "What to expect" right above Submit. */
export function ApplyModal({ job, checkins, myAppIds, onClose, onSubmit }: { job: Job; checkins: CheckIn[]; myAppIds: string[]; onClose: () => void; onSubmit: () => void }) {
  const [resume, setResume] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="apply-title">
        <div className="modal-head">
          <h2 id="apply-title">Apply to {job.company}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><Icon.close /></button>
        </div>
        <div className="modal-body">
          <h3 className="h3">Details from {job.company}:</h3>
          <p>Applying requires a few documents. Attach them below and get one step closer to your next job!</p>
          <b className="field-label">Attach your resume</b>
          {resume ? (
            <div className="file-ok">
              <Icon.checkOutline />
              <div className="grow">
                <div className="file-name">Sample_Student_Resume.pdf</div>
                <a href="#" className="link small" onClick={(e) => e.preventDefault()}>Preview document</a>
              </div>
              <button className="icon-btn" aria-label="Remove resume" onClick={() => setResume(false)}><Icon.close width={14} height={14} /></button>
            </div>
          ) : (
            <button className="btn outline" onClick={() => setResume(true)}>Attach sample resume</button>
          )}

          <WhatToExpect jobId={job.id} checkins={checkins} myAppIds={myAppIds} variant="compact" />
        </div>
        <div className="modal-foot">
          {!resume && <span className="error-text">Attach a resume to apply.</span>}
          <button
            className="btn primary"
            disabled={!resume || sending}
            onClick={() => {
              setSending(true)
              setTimeout(onSubmit, 500) // short pause so the button's loading state is visible
            }}
          >
            {sending ? 'Submitting…' : 'Submit Application'}
          </button>
        </div>
      </div>
    </>
  )
}
