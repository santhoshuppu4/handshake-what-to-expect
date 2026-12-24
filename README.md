# What to expect: a Handshake feature prototype

> **Prototype with made-up data.** Every company, job, number, note and name here is made up, apart from real tool names (Workday, Greenhouse, CodeSignal, HackerRank). It is not affiliated with Handshake and doesn't connect to any Handshake account.

**Live demo:** https://handshake-what-to-expect.vercel.app, no sign-in needed.

**Try it in 60 seconds:**
1. Open **Northwind Robotics**, read the **What to expect** card, and click **Apply**. The apply popup shows a short summary right above Submit.
2. Submit, then go to **Saved** (the Tracker). On the Northwind row, change the status pill from **Applied** to **Online assessment**. On the Board view, dragging the card does the same thing.
3. Answer the 10-second check-in.
4. Go back to the job. The card now says **24 students · including you**.
5. Open **Cobalt Systems** to see the not-enough-data state.

## The problem

Students apply blind. Before you apply, Handshake shows the pay, location and work authorization. It doesn't show whether people actually hear back, what the online assessment is, how many interview rounds to expect, or how long the whole thing takes.

Handshake used to fill some of this gap with student reviews, including interview reviews. But [as of August 2024](https://support.joinhandshake.com/hc/en-gb/articles/360000323168), reviews are no longer shown on employer pages. That was a big loss: Handshake's own team [found](https://learn.joinhandshake.com/career-centers/democratizing-information-reviews-and-q-and-a-on-handshake/) that students who read reviews were **47% more likely to return** within two weeks.

Other tools don't cover this either:
- Glassdoor has free-text, unverified interview reviews, mostly for full-time roles.
- Simplify and Jobright help you send more applications, but they don't know what happens after you send them.

Only Handshake has school-verified students and a Tracker that knows the moment someone moves forward.

## What changed (and what didn't)

The page around the change matches Handshake's current web app: navigation, job page, apply popup, the "Did you apply?" prompt for external jobs, and the Tracker. Everything else is new:

1. **A "What to expect" card on the job page.** It shows how far applicants got (online assessment, interview, offer), how many heard back and how fast, the most common assessment platform and length, interview rounds and format, and the most common topics.
2. **The same summary in the apply popup,** right above **Submit Application**, where the decision to apply happens.
3. **A check-in when you move an application forward.** Change an application's status in the Tracker (the status pill in the table, or by dragging on the new Board view) to Online assessment, Interviewing, Hired or Declined, and a short sheet asks 2–3 tap questions. The questions depend on the stage: platform and length for an assessment, rounds and format for interviews, and "did they tell you?" when an application closes. You can skip it, or turn the questions off entirely.
4. **Your answer counts right away.** The job's summary updates ("24 students · including you"), and the Tracker header shows how many employers you've helped students with.
5. **Prep help when you need it.** The Tracker's side panel shows the summary for each application. When an assessment invite arrives, what to expect is one click away.
6. **A privacy threshold.** A role shows nothing until **5 different students** have answered. Before that, it shows progress: "3 of 5 students have shared."

Two small Tracker additions make this work: an **Online assessment** status between Applied and Interviewing (the step most CS applications hit first), and a status pill you can change from the table. Pieces from my earlier draft (job ID detection from external apply links, follow-up dates and a calendar file) stay in the side panel.

**Matching Handshake's look.** I took colors, type and layout from screenshots of the real job page, the apply popup and the Tracker: `#121212` text, `#04191b` primary buttons, `#eaeaea` selected and filter states, `#ccdbff` alerts banner, lime `#d3fb52`, 8px button corners, and the same nav, filter bar, shortcut chips, table columns and tabs. Since the companies are made up, they all use Handshake's own placeholder logo (grey square, building icon). The Handshake logo itself is a plain lime tile, because the prototype doesn't copy the trademark.

The prototype also covers empty, not-enough-data, loading (skeleton) and storage-error states, and has a phone layout (try it at 390px wide).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 25 unit tests (insight maths, privacy threshold, link reader, dates, state)
npm run build      # static site in dist/
```

Built with Vite, React 19 and TypeScript, with no backend. Applications and check-ins live in two separate, versioned `localStorage` keys. Use **Reset demo data** in the footer to start over.

```
src/lib/insights.ts           check-in answers rolled up into the summary; privacy threshold
src/data/insights.ts          made-up totals "from other students"
src/lib/checkins.ts           stores your check-ins (separate from your applications)
src/components/WhatToExpect   the card (full on the job page, compact in the popup and Tracker)
src/components/CheckInSheet   the 10-second questions
src/components/ApplyModal     copy of Handshake's apply popup
src/pages/                    job page and Tracker
```

## How I used AI

**Tools:** Claude, used as a coding agent in a chat with a Linux sandbox. It wrote most of the first-draft code. I picked the problem, explored Handshake myself (screenshots of my own account, with personal details cropped out), reviewed every change, and pushed back when something was wrong. Handshake's recruiter told me AI help is fine for this role.

**Rules I gave the agent:**

- Made-up data only. Nothing copied from my Handshake account or anyone else's.
- Match the real UI from my screenshots, and don't redesign what isn't part of the change.
- Back every claim in the pitch with a source I can link. That's how we found the 2024 change that hid reviews and Handshake's 47% return-rate finding.
- Write the tests for the counting logic before the UI, and run tests plus a production build after every change.
- Look at real screenshots at desktop and phone width before calling anything done.
- No libraries the feature doesn't need.

**AI output I threw out:** two whole feature ideas. The first was a tracker for external applications. I built it, then realised Simplify and Huntr already do it, and it only helps after a student leaves Handshake. The second was an employer "decisions by" date. I dropped it because it only works if busy recruiters change how they work. "What to expect" needs nothing from employers, and it brings back something Handshake already knew works.

**AI output I changed:**
- The first version of the counting code guessed how many students had answered the topics question, so the percentages could drift. It also counted a topic twice when the same student mentioned it at both the assessment and the interview. I had it store the answer counts explicitly and count each topic once per student. There are tests for both cases now.
- In the first browser check, the "Application submitted!" message covered the check-in sheet's buttons, so I moved those messages to the top of the screen.

## A code choice: tap answers plus a minimum of 5, instead of written reviews

`src/lib/insights.ts` only accepts fixed options: platform, length, rounds, format, topics. Free text isn't allowed. Handshake's old reviews needed [two-step moderation](https://support.joinhandshake.com/hc/en-us/articles/360000462428). Fixed options can't contain names, insults or copied interview questions, so the summary can go live without any review step. Fixed options are also easy to count, so the summary is plain numbers instead of a wall of opinions.

The **minimum of 5 students** (`MIN_RESPONSES`) means nobody can work out one person's answers from the summary. Each student counts once per stage and once per topic, however many times they check in. The tests in `src/lib/insights.test.ts` pin all of this down.

## Assumptions

- Handshake still has its past job and interview reviews internally (its help pages say they're still collected, just no longer shown). Those could fill in the summaries on day one.
- For jobs you apply to inside Handshake, the employer's own status changes (Reviewed, Declined, Hired) could trigger check-ins and fill in "heard back" automatically. For external jobs, the student updates the stage.
- Students who check in may lean toward those who did well. A real version should weight answers using how far applications actually got in Handshake's own data, and label small samples.
- Summaries are grouped by employer and role over the last 12 months, so last summer's intern cycle counts for this summer's posting.
- The top **Saved** tab opens the Tracker, as it does in the current web app.

## How I'd measure whether it works

Run an A/B test with the card on or off on job pages:

- **Main metric:** students coming back within 2 weeks. Handshake's own benchmark is the 47% lift for students who read reviews.
- **Check-in health:** the share of stage changes that get a check-in, and how many roles cross the 5-student threshold each week.
- **Better applications:** completion rates on online assessments for students who saw the card, and fewer applications to roles where students rarely hear back.
- **Guardrails:** overall apply rate shouldn't drop, check-ins shouldn't slow the Tracker down, and privacy reports and employer complaints should stay near zero.
