import { useState, type ReactNode } from 'react'
import { Icon } from './Icons'

export type Route = 'search' | 'tracker'

type NavItem = { key: string; label: string; icon: keyof typeof Icon; badge?: string; count?: number; dot?: boolean }

// Same items and grouping as the real left nav (Dec 2026).
const GROUPS: NavItem[][] = [
  [
    { key: 'home', label: 'Home', icon: 'home' },
    { key: 'jobs', label: 'Jobs', icon: 'jobs' },
    { key: 'career', label: 'Career center', icon: 'career' },
    { key: 'toolkit', label: 'Jobs toolkit', icon: 'spark', badge: 'Beta' },
  ],
  [
    { key: 'inbox', label: 'Inbox', icon: 'inbox', count: 3 },
    { key: 'events', label: 'Events', icon: 'events' },
    { key: 'people', label: 'People', icon: 'people' },
    { key: 'employers', label: 'Employers', icon: 'employers' },
    { key: 'feed', label: 'Feed', icon: 'feed' },
  ],
  [
    { key: 'studio', label: 'AI Skills Studio', icon: 'studio', dot: true },
    { key: 'showcase', label: 'Showcase', icon: 'rocket' },
  ],
]

export function Shell({ route, onNavigate, children }: { route: Route; onNavigate: (r: Route) => void; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(true)
  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        {/* A plain lime tile stands in for Handshake's logo: the prototype doesn't copy the trademark. */}
        <div className="logo" aria-label="Logo placeholder">h</div>
        <nav>
          {GROUPS.map((group, gi) => (
            <div key={gi} className="nav-group">
              {group.map((n) => {
                const I = Icon[n.icon]
                return (
                  <a
                    key={n.key}
                    className={`nav-item ${n.key === 'jobs' ? 'active' : ''}`}
                    href="#/search"
                    onClick={(e) => { e.preventDefault(); if (n.key === 'jobs') onNavigate('search'); setMenuOpen(false) }}
                  >
                    <I /> <span>{n.label}</span>
                    {n.badge && <span className="beta">{n.badge}</span>}
                    {n.count !== undefined && <span className="count">{n.count}</span>}
                    {n.dot && <span className="blue-dot" aria-hidden />}
                  </a>
                )
              })}
            </div>
          ))}
          <div className="nav-group">
            <button className="nav-item nav-toggle" aria-expanded={aiOpen} onClick={() => setAiOpen((o) => !o)}>
              <span className={`chev-ic ${aiOpen ? 'open' : ''}`} aria-hidden>›</span> <span>AI work</span>
            </button>
            {aiOpen && ['Projects', 'Payments', 'Referrals'].map((l) => (
              <a key={l} className="nav-item sub" href="#" onClick={(e) => e.preventDefault()}><span>{l}</span></a>
            ))}
          </div>
        </nav>
        <div className="setup-card">
          <div className="setup-head"><span className="ring" aria-hidden /> Finish setup</div>
          <ul>
            <li className="done"><Icon.checkOutline width={13} height={13} /> <s>Upload resume</s></li>
            <li><span className="circle" /> Complete profile</li>
            <li><span className="circle" /> Set job interests</li>
          </ul>
        </div>
        <button className="get-app"><Icon.table width={14} height={14} /> Get the app</button>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="hamburger" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Icon.menu /></button>
          <div className="tabs" role="tablist">
            <span className="tabs-title">Jobs</span>
            <button role="tab" aria-selected={route === 'search'} className={route === 'search' ? 'on' : ''} onClick={() => onNavigate('search')}>Search</button>
            <button role="tab" aria-selected={route === 'tracker'} className={route === 'tracker' ? 'on' : ''} onClick={() => onNavigate('tracker')}>Saved</button>
          </div>
          <div className="topbar-right">
            <span className="proto-label" role="note">Prototype with made-up data</span>
            <span className="bell"><Icon.bell /><span className="dot">2</span></span>
            <span className="avatar" title="Made-up student">JD</span>
          </div>
        </header>
        {children}
      </div>
    </div>
  )
}

/**
 * Company logo slot. The companies are made up, so every one uses Handshake's own
 * fallback for employers without a logo: a light bordered square with a building icon.
 */
export function Logo({ size = 48 }: { text?: string; color?: string; size?: number }) {
  return (
    <span className="co-logo" style={{ width: size, height: size }} aria-hidden>
      <Icon.employers width={size * 0.42} height={size * 0.42} />
    </span>
  )
}
