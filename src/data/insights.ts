// Made-up check-in totals from other students. No real people or numbers.
import type { InsightBase } from '../lib/insights'

const empty = { platforms: {}, durations: {}, rounds: {}, formats: {}, topics: {}, formatAnswerers: 0, topicAnswerers: 0 }

export const INSIGHT_BASE: InsightBase[] = [
  {
    // Northwind Robotics, ML Engineer Intern (native apply)
    jobId: 'job-1',
    responses: 23,
    reachedAssessment: 14,
    reachedInterview: 6,
    offers: 2,
    heardBack: 18,
    weeksToDecision: [3, 5],
    platforms: { CodeSignal: 10, HackerRank: 3, Other: 1 },
    durations: { '45–90 min': 9, 'Under 45 min': 3, 'Over 90 min': 2 },
    rounds: { '2': 4, '3+': 1, '1': 1 },
    formats: { 'Live coding': 5, 'Project deep-dive': 4, Behavioral: 3 },
    topics: { 'ML basics': 11, 'Arrays & strings': 9, Debugging: 4, SQL: 2 },
    formatAnswerers: 6,
    topicAnswerers: 15,
  },
  {
    // Lumen Labs, SWE Intern AI Platform (external, Greenhouse)
    jobId: 'job-2',
    responses: 41,
    reachedAssessment: 22,
    reachedInterview: 9,
    offers: 3,
    heardBack: 25,
    weeksToDecision: [4, 7],
    platforms: { HackerRank: 15, 'Take-home project': 5, Other: 2 },
    durations: { 'Over 90 min': 12, '45–90 min': 8, 'Under 45 min': 2 },
    rounds: { '3+': 6, '2': 3 },
    formats: { 'Live coding': 8, 'System design': 5, Behavioral: 7 },
    topics: { 'Arrays & strings': 16, 'Graphs & trees': 12, 'OOP design': 6, SQL: 3 },
    formatAnswerers: 9,
    topicAnswerers: 24,
  },
  {
    // Cobalt Systems: too few answers yet, so the card shows its empty state.
    jobId: 'job-3',
    ...empty,
    responses: 3,
    reachedAssessment: 1,
    reachedInterview: 1,
    offers: 0,
    heardBack: 2,
    weeksToDecision: [2, 4],
  },
  {
    // Brightline Health (seed application in the Tracker)
    jobId: 'seed-1',
    responses: 17,
    reachedAssessment: 11,
    reachedInterview: 4,
    offers: 1,
    heardBack: 13,
    weeksToDecision: [2, 4],
    platforms: { HackerRank: 9, CodeSignal: 2 },
    durations: { '45–90 min': 8, 'Under 45 min': 3 },
    rounds: { '2': 3, '1': 1 },
    formats: { Behavioral: 4, 'Live coding': 2 },
    topics: { SQL: 10, 'Arrays & strings': 6, 'ML basics': 3 },
    formatAnswerers: 4,
    topicAnswerers: 11,
  },
  {
    // Vantage AI (seed application in Interviewing)
    jobId: 'seed-2',
    responses: 29,
    reachedAssessment: 15,
    reachedInterview: 8,
    offers: 2,
    heardBack: 21,
    weeksToDecision: [3, 6],
    platforms: { CodeSignal: 9, 'Take-home project': 6 },
    durations: { 'Over 90 min': 7, '45–90 min': 8 },
    rounds: { '3+': 5, '2': 3 },
    formats: { 'Project deep-dive': 6, 'Live coding': 5, 'System design': 4 },
    topics: { 'ML basics': 12, 'Arrays & strings': 8, 'OOP design': 5 },
    formatAnswerers: 8,
    topicAnswerers: 15,
  },
]

export function baseFor(jobId: string): InsightBase | undefined {
  return INSIGHT_BASE.find((b) => b.jobId === jobId)
}
