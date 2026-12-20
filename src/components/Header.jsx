import { useEffect, useState } from 'react';
import { getLunarState, getUpcomingPhases } from '../lib/astronomy.js';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'current-phase', label: 'Current Phase' },
  { id: 'phases-orbit', label: 'Phases & Orbit' },
  { id: 'calendar-journey', label: 'Month & Year' },
  { id: 'moon-history', label: 'Moon History' },
];

export default function Header({ onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
    return () => spy.disconnect();
  }, []);

  const live = getLunarState(now);
  const nextFull = getUpcomingPhases(now).find((p) => p.id === 'full');
  const fullDateLabel = nextFull
    ? nextFull.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : '—';

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="site-header" id="site-header">
      <div className="utility-strip">
        <div className="utility-inner">
          <div className="utility-left">
            <span className="pulse-dot" />
            <span id="live-utc-clock">{now.toISOString().replace('T', ' ').slice(0, 19)} UTC</span>
            <span className="sep">•</span>
            <span id="utility-phase-text">
              {live.phaseName} ({live.illuminationPct.toFixed(1)}% lit)
            </span>
          </div>
          <div className="utility-right">
            <span id="utility-next-full">
              {nextFull ? `Next Full Moon: ${fullDateLabel} (${nextFull.daysAway.toFixed(1)}d)` : 'Next Full Moon: —'}
            </span>
          </div>
        </div>
      </div>

      <nav className="main-nav" aria-label="Primary Navigation">
        <a href="#home" className="brand" onClick={(e) => handleLinkClick(e, 'home')}>
          <svg className="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7" />
            <circle cx="24" cy="24" r="14" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.4" />
            <polygon points="24,6 39.5,33 8.5,33" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.55" fill="none" />
            <polygon points="24,42 8.5,15 39.5,15" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.35" fill="none" />
            <path d="M27.5 16.5a8 8 0 1 0 0 15 6.4 6.4 0 1 1 0-15Z" fill="currentColor" />
          </svg>
          <div className="brand-text">
            <span className="brand-name">SELENE</span>
            <span className="brand-sub">Lunar Observatory</span>
          </div>
        </a>

        <button
          className="nav-toggle"
          id="nav-toggle"
          aria-label="Toggle Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <ul className={`nav-links${menuOpen ? ' open' : ''}`} id="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={activeId === item.id ? 'active' : ''}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
