import { useMemo, useState } from 'react';
import { getLunarState, getMonthCalendar, getYearMajorPhases } from '../lib/astronomy.js';
import { FULL_MOON_NAMES, MONTH_NAMES, SPECIAL_EVENTS_2026 } from '../lib/data.js';
import MoonDisc from './MoonDisc.jsx';

function isoDateKey(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function localInputDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function CalendarSection({ texturesReady, southernHemisphere, onOpenDate }) {
  const now = new Date();
  const [tab, setTab] = useState('month');
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [almanacYear, setAlmanacYear] = useState(now.getFullYear());

  const cal = useMemo(() => getMonthCalendar(calYear, calMonth), [calYear, calMonth]);
  const monthExactBadges = useMemo(() => {
    const map = {};
    getYearMajorPhases(calYear)
      .filter((e) => e.month === calMonth)
      .forEach((e) => {
        map[e.day] =
          e.id === 'new' ? 'New' : e.id === 'full' ? 'Full' : e.id === 'first-quarter' ? '1st Qtr' : 'Last Qtr';
      });
    return map;
  }, [calYear, calMonth]);

  const yearEvents = useMemo(() => getYearMajorPhases(almanacYear), [almanacYear]);
  const todayKey = localInputDate(now);

  const shiftMonth = (delta) => {
    let m = calMonth + delta;
    let y = calYear;
    if (m < 0) {
      m = 11;
      y--;
    } else if (m > 11) {
      m = 0;
      y++;
    }
    setCalMonth(m);
    setCalYear(y);
  };

  return (
    <section id="calendar-journey" className="content-section">
      <div className="section-header reveal">
        <p className="eyebrow">Every Night Tracked</p>
        <h2 className="section-heading">Monthly &amp; Yearly Moon Journey</h2>
        <p className="section-lead">
          Follow the Moon across an entire month day by day, or zoom out to the whole year’s almanac—highlighting named Full Moons, Supermoons, Blue Moons, and Lunar Eclipses.
        </p>
      </div>

      <div className="view-tabs reveal" role="tablist">
        <button
          className={`tab-btn${tab === 'month' ? ' active' : ''}`}
          role="tab"
          aria-selected={tab === 'month'}
          onClick={() => setTab('month')}
        >
          Monthly Calendar
        </button>
        <button
          className={`tab-btn${tab === 'year' ? ' active' : ''}`}
          role="tab"
          aria-selected={tab === 'year'}
          onClick={() => setTab('year')}
        >
          Full Year Almanac
        </button>
      </div>

      <div className={`cal-panel${tab === 'month' ? ' active' : ''}`} id="panel-month">
        <div className="cal-toolbar">
          <div className="cal-nav-group">
            <button id="cal-prev-month" className="icon-btn" aria-label="Previous month" onClick={() => shiftMonth(-1)}>
              ‹
            </button>
            <h3 id="cal-month-heading">
              {MONTH_NAMES[calMonth]} {calYear}
            </h3>
            <button id="cal-next-month" className="icon-btn" aria-label="Next month" onClick={() => shiftMonth(1)}>
              ›
            </button>
          </div>
          <div className="cal-nav-group">
            <button
              id="cal-jump-today"
              className="btn btn-outline btn-sm"
              onClick={() => {
                const n = new Date();
                setCalYear(n.getFullYear());
                setCalMonth(n.getMonth());
              }}
            >
              Today
            </button>
          </div>
        </div>

        <div className="cal-weekdays" aria-hidden="true">
          <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
        </div>

        <div className="cal-grid" id="cal-grid">
          {Array.from({ length: cal.firstDayWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="cal-day-empty" />
          ))}
          {cal.days.map((item) => {
            const key = isoDateKey(item.date);
            const special = SPECIAL_EVENTS_2026[key];
            const isToday = key === todayKey;
            const badgeText = special ? special.badge : monthExactBadges[item.day] || '';
            const badgeClass = special ? special.type : '';
            const eclipseVal = special && special.type === 'eclipse' ? 0.8 : 0;

            return (
              <button
                key={key}
                className={`cal-day${isToday ? ' is-today' : ''}${special ? ' is-special' : ''}`}
                onClick={() => onOpenDate(item.date, item.state, special)}
              >
                <span className="cal-day-num">{item.day}</span>
                {badgeText && <span className={`cal-badge ${badgeClass}`}>{badgeText}</span>}
                <MoonDisc
                  elongationDeg={item.state.elongation}
                  southernHemisphere={southernHemisphere}
                  eclipse={eclipseVal}
                  ready={texturesReady}
                  size={64}
                />
                <span className="cal-day-pct">{Math.round(item.state.illuminationPct)}%</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`cal-panel${tab === 'year' ? ' active' : ''}`} id="panel-year">
        <div className="cal-toolbar">
          <div className="cal-nav-group">
            <button id="year-prev" className="icon-btn" aria-label="Previous year" onClick={() => setAlmanacYear((y) => y - 1)}>
              ‹
            </button>
            <h3 id="year-heading">{almanacYear} Lunar Almanac</h3>
            <button id="year-next" className="icon-btn" aria-label="Next year" onClick={() => setAlmanacYear((y) => y + 1)}>
              ›
            </button>
          </div>
          <span className="mono-label">Click any month to open its daily calendar</span>
        </div>

        <div className="events-banner" id="year-events-banner">
          {almanacYear === 2026 ? (
            Object.entries(SPECIAL_EVENTS_2026).map(([dateKey, ev]) => (
              <button
                key={dateKey}
                className={`event-chip ${ev.type}`}
                onClick={() => {
                  const [y, m, d] = dateKey.split('-').map(Number);
                  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
                  onOpenDate(dt, getLunarState(dt), ev);
                }}
              >
                <span className="ev-date">{dateKey}</span>
                <strong>{ev.label}</strong>
                <p>{ev.note}</p>
              </button>
            ))
          ) : (
            <div className="event-chip" style={{ gridColumn: '1 / -1' }}>
              <span className="ev-date">Dynamic Ephemeris</span>
              <strong>Viewing {almanacYear}</strong>
              <p>All principal New Moons, Quarters, Full Moons, and perigee supermoon candidates calculated live in your browser.</p>
            </div>
          )}
        </div>

        <div className="year-grid" id="year-grid">
          {Array.from({ length: 12 }).map((_, m) => {
            const monthEvents = yearEvents.filter((e) => e.month === m);
            const meta = FULL_MOON_NAMES[m];
            return (
              <button
                key={m}
                className="year-month-card"
                style={{ textAlign: 'left' }}
                onClick={() => {
                  setCalYear(almanacYear);
                  setCalMonth(m);
                  setTab('month');
                }}
              >
                <div className="ym-head">
                  <h4>{MONTH_NAMES[m]}</h4>
                  <span>{meta.name}</span>
                </div>
                <div className="ym-phases">
                  {monthEvents.map((e, i) => (
                    <div className="ym-phase-row" key={`${e.id}-${i}`}>
                      <span>
                        {e.name}
                        {e.id === 'full' && e.isPerigee ? ' ★' : ''}
                      </span>
                      <strong>
                        {MONTH_NAMES[m].slice(0, 3)} {e.day} • {e.zodiac.symbol}
                      </strong>
                    </div>
                  ))}
                </div>
                <p className="ym-lore">{meta.lore}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
