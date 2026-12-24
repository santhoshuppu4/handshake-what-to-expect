// Reads an "Apply externally" link and works out which applicant tracking
// system (ATS) it points to, plus the employer's job ID when the URL has one.
//
// Why: Handshake can't see what happens on Workday or Greenhouse, and the job
// ID is the one thing recruiters quote back to you ("JR113941 is under review").
// Pulling it from the link at apply time means you never have to look it up.

export type AtsName =
  | 'Workday'
  | 'Greenhouse'
  | 'Lever'
  | 'Ashby'
  | 'iCIMS'
  | 'SmartRecruiters'
  | 'Company site'
  | 'Handshake'

export interface AtsInfo {
  ats: AtsName
  jobId: string | null
  host: string
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function parseApplyUrl(raw: string): AtsInfo | null {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

  const host = url.hostname.toLowerCase()
  const parts = url.pathname.split('/').filter(Boolean)

  // Workday: <tenant>.wd5.myworkdayjobs.com/<site>/job/<location>/<Title>_<ID>[/apply]
  // The ID is whatever follows the last underscore in the title segment,
  // e.g. "AI-Engineering-Intern_R-51782" or "Intern--IT-Software_JR113941".
  if (host.endsWith('.myworkdayjobs.com') || host.endsWith('.myworkdaysite.com')) {
    const titleSeg = [...parts].reverse().find((p) => p.includes('_'))
    const id = titleSeg ? titleSeg.slice(titleSeg.lastIndexOf('_') + 1) : null
    return { ats: 'Workday', jobId: id && /\d/.test(id) ? id : null, host }
  }

  // Greenhouse: boards.greenhouse.io/<co>/jobs/<id> or job-boards.greenhouse.io/<co>/jobs/<id>
  if (host.endsWith('greenhouse.io')) {
    const i = parts.indexOf('jobs')
    const id = i >= 0 ? parts[i + 1] : url.searchParams.get('token')
    return { ats: 'Greenhouse', jobId: id && /^\d+$/.test(id) ? id : null, host }
  }

  // Company career sites that embed Greenhouse pass the ID as ?gh_jid=<id>
  const ghJid = url.searchParams.get('gh_jid')
  if (ghJid && /^\d+$/.test(ghJid)) {
    return { ats: 'Greenhouse', jobId: ghJid, host }
  }

  // Lever: jobs.lever.co/<co>/<uuid>[/apply]
  if (host === 'jobs.lever.co') {
    const id = parts[1] && UUID.test(parts[1]) ? parts[1] : null
    return { ats: 'Lever', jobId: id, host }
  }

  // Ashby: jobs.ashbyhq.com/<co>/<uuid>[/application]
  if (host === 'jobs.ashbyhq.com') {
    const id = parts[1] && UUID.test(parts[1]) ? parts[1] : null
    return { ats: 'Ashby', jobId: id, host }
  }

  // iCIMS: careers-<co>.icims.com/jobs/<id>/<slug>/job
  if (host.endsWith('.icims.com')) {
    const i = parts.indexOf('jobs')
    const id = i >= 0 && /^\d+$/.test(parts[i + 1] ?? '') ? parts[i + 1] : null
    return { ats: 'iCIMS', jobId: id, host }
  }

  // SmartRecruiters: jobs.smartrecruiters.com/<co>/<id>-<slug>
  if (host === 'jobs.smartrecruiters.com') {
    const m = parts[1]?.match(/^(\d+)/)
    return { ats: 'SmartRecruiters', jobId: m ? m[1] : null, host }
  }

  return { ats: 'Company site', jobId: null, host }
}

// Long IDs (Lever/Ashby UUIDs) are noisy on a card; show the first block.
export function shortJobId(id: string | null): string | null {
  if (!id) return null
  return UUID.test(id) ? id.slice(0, 8) : id
}
