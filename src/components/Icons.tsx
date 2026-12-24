// Simple line icons drawn to roughly match Handshake's outline style.
import type { SVGProps } from 'react'

const base = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const Icon = {
  home: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M9 15l2-6 4-2-2 6z" /></svg>),
  jobs: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="7" width="7" height="13" rx="1" /><rect x="10" y="3" width="11" height="17" rx="1" /><path d="M13 7h5M13 11h5M13 15h5" /></svg>),
  career: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></svg>),
  spark: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z" /></svg>),
  inbox: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M3 13l3-8h12l3 8v6H3z" /><path d="M3 13h5l1 2h6l1-2h5" /></svg>),
  events: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>),
  people: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-4 3.4-6 6.5-6s5.7 2 6.5 6" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14c3 0 4.8 2 5.5 5" /></svg>),
  employers: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" /></svg>),
  feed: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="4" y="4" width="16" height="16" rx="1" /><path d="M8 9h8M8 13h8M8 17h5" /></svg>),
  bell: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 16V11a6 6 0 1112 0v5l2 2H4z" /><path d="M10 20a2 2 0 004 0" /></svg>),
  search: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>),
  filters: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>),
  bookmark: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M7 4h10v17l-5-4-5 4z" /></svg>),
  close: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>),
  external: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" /></svg>),
  question: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 4M12 17h.01" /></svg>),
  check: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" fill="currentColor" stroke="none" /><path d="M8 12.5l2.5 2.5L16 9.5" stroke="#fff" /></svg>),
  checkOutline: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.5 2.5L16 9.5" /></svg>),
  money: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="6" width="18" height="12" rx="1" /><circle cx="12" cy="12" r="2.5" /></svg>),
  pin: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 21s-6-5.5-6-11a6 6 0 1112 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></svg>),
  building: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="4" y="9" width="7" height="12" /><rect x="11" y="3" width="9" height="18" /><path d="M14 7h3M14 11h3M14 15h3" /></svg>),
  doc: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 3h9l3 3v15H6z" /><path d="M9 9h6M9 13h6M9 17h4" /></svg>),
  calendar: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8 14h3" /></svg>),
  board: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="11" rx="1" /><rect x="17" y="4" width="4" height="7" rx="1" /></svg>),
  table: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M3 9h18M3 14h18M9 9v11" /></svg>),
  studio: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M8 4l-3 16M19 4l-3 16M5.5 12h12" /></svg>),
  rocket: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M14 4c3 0 6 3 6 6l-7 7-6-6z" /><path d="M7 11l-3 1 2 2M13 17l-1 3-2-2" /><circle cx="15" cy="9" r="1.5" /><path d="M6 16c-1.5 1.5-2 4-2 4s2.5-.5 4-2" /></svg>),
  dots: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="6" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="18" cy="12" r="1" fill="currentColor" /></svg>),
  chevron: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M7 10l5 5 5-5" /></svg>),
  menu: (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>),
}
