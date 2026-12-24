// Everything here is made up: companies, jobs, links, dates and notes.
// Dates are relative to "today" so the demo always shows overdue and upcoming
// follow-ups no matter when someone opens it.

import { parseApplyUrl } from '../lib/ats'
import { addDays, todayISO } from '../lib/dates'
import type { Application, Job, Stage } from '../lib/types'

export const JOBS: Job[] = [
  {
    id: 'job-1',
    company: 'Northwind Robotics',
    industry: 'Robotics & Automation',
    logo: 'NR',
    logoColor: '#1f2937',
    title: 'Machine Learning Engineer Intern, Summer 2027',
    pay: '$45–58/hr',
    location: 'Hybrid · San Jose, CA',
    type: 'Internship',
    dates: 'June 7, 2027 – August 27, 2027',
    postedDaysAgo: 3,
    applyBy: 'January 30, 2027 at 11:59 PM',
    applyMode: 'native',
    applyUrl: 'https://app.joinhandshake.com/jobs/0000001', // made up; native jobs apply inside Handshake
    workAuth: 'US work authorization not required',
    description: [
      'Join the perception team to train, evaluate and deploy models that run on our warehouse robots.',
      'You will build data pipelines, run experiments in PyTorch and help ship models to edge devices.',
      'Currently pursuing a BS or MS in Computer Science or a related field, graduating Dec 2027 – Jun 2028.',
    ],
  },
  {
    id: 'job-2',
    company: 'Lumen Labs',
    industry: 'Internet & Software',
    logo: 'LL',
    logoColor: '#4338ca',
    title: 'Software Engineer Intern, AI Platform',
    pay: '$50–62/hr',
    location: 'Onsite · San Francisco, CA',
    type: 'Internship',
    dates: 'June 14, 2027 – September 3, 2027',
    postedDaysAgo: 6,
    applyBy: 'February 15, 2027 at 11:59 PM',
    applyMode: 'external',
    applyUrl: 'https://job-boards.greenhouse.io/lumenlabs/jobs/7712345',
    workAuth: 'US work authorization not required',
    description: [
      'Build the services that let our researchers deploy and monitor models in production.',
      'Work across Python and Go services, Kubernetes, and our internal evaluation tooling.',
    ],
  },
  {
    id: 'job-3',
    company: 'Cobalt Systems',
    industry: 'Electronic & Computer Hardware',
    logo: 'CS',
    logoColor: '#0f766e',
    title: 'Embedded AI Intern',
    pay: '$40–52/hr',
    location: 'Onsite · Irvine, CA',
    type: 'Internship',
    dates: 'June 1, 2027 – August 20, 2027',
    postedDaysAgo: 9,
    applyBy: 'January 20, 2027 at 11:59 PM',
    applyMode: 'external',
    applyUrl: 'https://jobs.lever.co/cobaltsystems/3f2b9c1e-8a7d-4c2b-9e1f-0a1b2c3d4e5f/apply',
    workAuth: 'US work authorization not required',
    description: [
      'Optimize neural networks for low-power chips and measure accuracy versus latency on real hardware.',
      'C++ and Python required; ONNX or TensorRT experience is a plus.',
    ],
  },
]

const SEED: {
  company: string
  logo: string
  logoColor: string
  title: string
  location: string
  url: string
  stage: Stage
  appliedDaysAgo: number
  followUpInDays: number | null
  notes: string
  history: [number, string][]
}[] = [
  {
    company: 'Brightline Health',
    logo: 'BH',
    logoColor: '#b45309',
    title: 'Data Science Intern',
    location: 'Remote',
    url: 'https://brightline.wd1.myworkdayjobs.com/External/job/Remote/Data-Science-Intern_R-30981',
    stage: 'assessment',
    appliedDaysAgo: 12,
    followUpInDays: -2,
    notes: 'HackerRank OA: 2 SQL + 1 Python question, 90 min. Due before Friday.',
    history: [[12, 'Applied on Workday'], [5, 'Moved to Online assessment']],
  },
  {
    company: 'Vantage AI',
    logo: 'VA',
    logoColor: '#7c3aed',
    title: 'AI Engineer Intern',
    location: 'Onsite · Seattle, WA',
    url: 'https://job-boards.greenhouse.io/vantageai/jobs/5550123',
    stage: 'interviewing',
    appliedDaysAgo: 21,
    followUpInDays: 1,
    notes: 'Recruiter screen went well (Priya, made-up name). Tech round next: LLM evals + system design. Send thank-you after.',
    history: [[21, 'Applied on Greenhouse'], [10, 'Moved to Interviewing']],
  },
  {
    company: 'Redwood Analytics',
    logo: 'RA',
    logoColor: '#be123c',
    title: 'Machine Learning Intern',
    location: 'Hybrid · Los Angeles, CA',
    url: 'https://redwood.wd3.myworkdayjobs.com/Careers/job/Los-Angeles/Machine-Learning-Intern_JR118302',
    stage: 'applied',
    appliedDaysAgo: 34,
    followUpInDays: -6,
    notes: 'No reply yet. Ask the alum from the career fair about the team timeline.',
    history: [[34, 'Applied on Workday']],
  },
  {
    company: 'Harbor Logistics',
    logo: 'HL',
    logoColor: '#0369a1',
    title: 'Software Engineering Intern',
    location: 'Onsite · Long Beach, CA',
    url: 'https://careers-harbor.icims.com/jobs/48213/software-engineering-intern/job',
    stage: 'applied',
    appliedDaysAgo: 4,
    followUpInDays: 10,
    notes: '',
    history: [[4, 'Applied on iCIMS']],
  },
  {
    company: 'Quill Robotics',
    logo: 'QR',
    logoColor: '#15803d',
    title: 'Perception Intern',
    location: 'Onsite · Pittsburgh, PA',
    url: 'https://jobs.ashbyhq.com/quill/9a8b7c6d-1234-4abc-9def-0123456789ab',
    stage: 'offer',
    appliedDaysAgo: 48,
    followUpInDays: 5,
    notes: 'Offer: $48/hr, 12 weeks. Decision due in a week. Ask about return-offer rate.',
    history: [[48, 'Applied on Ashby'], [30, 'Moved to Interviewing'], [3, 'Moved to Offer']],
  },
  {
    company: 'Atlas Fintech',
    logo: 'AF',
    logoColor: '#475569',
    title: 'Backend Engineer Intern',
    location: 'Onsite · New York, NY',
    url: 'https://jobs.smartrecruiters.com/AtlasFintech/743999123456-backend-engineer-intern',
    stage: 'closed',
    appliedDaysAgo: 60,
    followUpInDays: null,
    notes: 'Rejection email after OA. Reapply next cycle.',
    history: [[60, 'Applied on SmartRecruiters'], [41, 'Moved to Online assessment'], [33, 'Moved to Closed']],
  },
]

function isoDaysAgo(n: number): string {
  return addDays(todayISO(), -n)
}

export function seedApplications(): Application[] {
  return SEED.map((s, i) => {
    const info = parseApplyUrl(s.url)!
    return {
      id: `app-seed-${i + 1}`,
      jobId: `seed-${i + 1}`,
      company: s.company,
      logo: s.logo,
      logoColor: s.logoColor,
      title: s.title,
      location: s.location,
      applyUrl: s.url,
      ats: info.ats,
      externalJobId: info.jobId,
      stage: s.stage,
      appliedAt: isoDaysAgo(s.appliedDaysAgo),
      followUpOn: s.followUpInDays === null ? null : addDays(todayISO(), s.followUpInDays),
      notes: s.notes,
      history: s.history.map(([daysAgo, text]) => ({ at: isoDaysAgo(daysAgo), text })),
    }
  })
}
