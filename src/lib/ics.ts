// Builds a one-event .ics file so a follow-up can go on the student's own
// calendar. No server, no calendar permissions: the browser just downloads it.

function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

export function buildFollowUpIcs(opts: { title: string; company: string; dateISO: string; details: string; uid: string }): string {
  const day = opts.dateISO.replace(/-/g, '')
  const [y, m, d] = opts.dateISO.split('-').map(Number)
  const next = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10).replace(/-/g, '')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Handshake Tracker Prototype//EN',
    'BEGIN:VEVENT',
    `UID:${opts.uid}@tracker-prototype`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day}`,
    `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(`Follow up: ${opts.company} – ${opts.title}`)}`,
    `DESCRIPTION:${esc(opts.details)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export function downloadIcs(filename: string, contents: string): void {
  const blob = new Blob([contents], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
