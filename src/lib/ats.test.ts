import { describe, expect, it } from 'vitest'
import { parseApplyUrl, shortJobId } from './ats'

describe('parseApplyUrl', () => {
  it('reads Workday job IDs from the title segment', () => {
    expect(
      parseApplyUrl('https://crowe.wd12.myworkdayjobs.com/external_careers/job/Chicago-IL-USA/AI-Engineering-Intern_R-51782/apply'),
    ).toEqual({ ats: 'Workday', jobId: 'R-51782', host: 'crowe.wd12.myworkdayjobs.com' })
  })

  it('handles Workday IDs like JR113941 and titles with underscores in them', () => {
    expect(
      parseApplyUrl('https://acme.wd1.myworkdayjobs.com/en-US/Careers/job/Boise-ID/Intern--IT_Software-Engineer_JR113941')?.jobId,
    ).toBe('JR113941')
  })

  it('returns no ID for a Workday search page', () => {
    expect(parseApplyUrl('https://acme.wd1.myworkdayjobs.com/Careers')).toEqual({
      ats: 'Workday',
      jobId: null,
      host: 'acme.wd1.myworkdayjobs.com',
    })
  })

  it('reads Greenhouse board links (old and new hosts)', () => {
    expect(parseApplyUrl('https://boards.greenhouse.io/examplelabs/jobs/7712345')?.jobId).toBe('7712345')
    expect(parseApplyUrl('https://job-boards.greenhouse.io/examplelabs/jobs/7712345')?.ats).toBe('Greenhouse')
  })

  it('detects Greenhouse embedded on a company site via gh_jid', () => {
    expect(parseApplyUrl('https://example.com/careers/role?gh_jid=5550123')).toEqual({
      ats: 'Greenhouse',
      jobId: '5550123',
      host: 'example.com',
    })
  })

  it('reads Lever and Ashby UUIDs', () => {
    const id = '3f2b9c1e-8a7d-4c2b-9e1f-0a1b2c3d4e5f'
    expect(parseApplyUrl(`https://jobs.lever.co/example/${id}/apply`)).toEqual({ ats: 'Lever', jobId: id, host: 'jobs.lever.co' })
    expect(parseApplyUrl(`https://jobs.ashbyhq.com/example/${id}`)?.ats).toBe('Ashby')
  })

  it('reads iCIMS and SmartRecruiters IDs', () => {
    expect(parseApplyUrl('https://careers-example.icims.com/jobs/48213/ml-intern/job')?.jobId).toBe('48213')
    expect(parseApplyUrl('https://jobs.smartrecruiters.com/Example/743999123456-ml-intern')?.jobId).toBe('743999123456')
  })

  it('falls back to "Company site" for unknown hosts', () => {
    expect(parseApplyUrl('https://careers.example.org/jobs/ml-intern')).toEqual({
      ats: 'Company site',
      jobId: null,
      host: 'careers.example.org',
    })
  })

  it('rejects things that are not web links', () => {
    expect(parseApplyUrl('not a url')).toBeNull()
    expect(parseApplyUrl('mailto:recruiting@example.com')).toBeNull()
    expect(parseApplyUrl('')).toBeNull()
  })
})

describe('shortJobId', () => {
  it('shortens UUIDs and leaves other IDs alone', () => {
    expect(shortJobId('3f2b9c1e-8a7d-4c2b-9e1f-0a1b2c3d4e5f')).toBe('3f2b9c1e')
    expect(shortJobId('JR113941')).toBe('JR113941')
    expect(shortJobId(null)).toBeNull()
  })
})
