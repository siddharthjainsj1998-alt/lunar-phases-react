import { useEffect, useRef, useState } from 'react';
import { getLunarState, normalizeDeg } from '../lib/astronomy.js';
import { LUNAR_LANDMARKS, SPECIAL_EVENTS_2026 } from '../lib/data.js';
import InteractiveMoon3D from './InteractiveMoon3D.jsx';

function localInputDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoDateKey(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ObservatorySection({
  texturesReady,
  southernHemisphere,
  onToggleHemisphere,
  externalDate,
  onOpenLandmark,
}) {
  const [baseDate, setBaseDate] = useState(() => new Date());
  const [activeDate, setActiveDate] = useState(() => new Date());
  const [scrubberVal, setScrubberVal] = useState(0);
  const [rot, setRot] = useState({ lon: 0, lat: 0 });
  const [farActive, setFarActive] = useState(false);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [eclipseMode, setEclipseMode] = useState(false);
  const [playing, setPlaying] = useState(false);

  const spinRef = useRef(null);
  const playRef = useRef(null);
  const activeDateRef = useRef(activeDate);
  const baseDateRef = useRef(baseDate);
  activeDateRef.current = activeDate;
  baseDateRef.current = baseDate;

  // Jump to date when clicked from Calendar Modal
  useEffect(() => {
    if (!externalDate) return;
    setBaseDate(new Date(externalDate.getTime()));
    setActiveDate(new Date(externalDate.getTime()));
    setScrubberVal(0);
  }, [externalDate]);

  // Smooth Play/Pause lunar cycle animation
  useEffect(() => {
    if (!playing) {
      if (playRef.current) cancelAnimationFrame(playRef.current);
      return;
    }
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      const next = new Date(activeDateRef.current.getTime() + dt * 2.8 * 86400000);
      const offset = (next.getTime() - baseDateRef.current.getTime()) / 86400000;
      if (offset > 15 || offset < -15) {
        setBaseDate(new Date(next.getTime()));
        setScrubberVal(0);
      } else {
        setScrubberVal(offset);
      }
      setActiveDate(next);
      playRef.current = requestAnimationFrame(tick);
    };
    playRef.current = requestAnimationFrame(tick);
    return () => {
      if (playRef.current) cancelAnimationFrame(playRef.current);
    };
  }, [playing]);

  const animateLonTo = (targetLon) => {
    if (spinRef.current) cancelAnimationFrame(spinRef.current);
    const step = () => {
      setRot((prev) => {
        const diff = targetLon - prev.lon;
        if (Math.abs(diff) < 0.6) {
          spinRef.current = null;
          return { ...prev, lon: targetLon };
        }
        spinRef.current = requestAnimationFrame(step);
        return { ...prev, lon: prev.lon + diff * 0.14 };
      });
    };
    spinRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (spinRef.current) cancelAnimationFrame(spinRef.current);
    };
  }, []);

  const st = getLunarState(activeDate);
  const normLon = normalizeDeg(rot.lon);
  const isFacingFar = normLon > 95 && normLon < 265;
  const orbitRad = (st.elongation * Math.PI) / 180;
  const dotX = 90 + Math.cos(Math.PI - orbitRad) * 70;
  const dotY = 90 + Math.sin(Math.PI - orbitRad) * 70;
  const flip = southernHemisphere ? -1 : 1;
  const dateKey = isoDateKey(st.date);
  const specialEvent = SPECIAL_EVENTS_2026[dateKey];

  let specialNote = 'Drag the Moon sphere directly to spin 360° around to its hidden Far Side.';
  let specialColor = undefined;
  if (specialEvent) {
    specialNote = `✦ ${specialEvent.label}: ${specialEvent.note}`;
    specialColor = '#fde68a';
  } else if (st.isPerigee) {
    specialNote = '✦ Near lunar perigee — appears slightly larger & brighter in the sky.';
    specialColor = '#fde68a';
  } else if (st.isApogee) {
    specialNote = '✦ Near lunar apogee — farthest point of its elliptical orbit.';
    specialColor = '#bae6fd';
  }

  return (
    <section id="current-phase" className="content-section">
      <div className="section-header reveal">
        <p className="eyebrow">Live Lunar Instrument</p>
        <h2 className="section-heading">Current Phase &amp; Telemetry</h2>
        <p className="section-lead">
          Modeled after NASA’s Scientific Visualization Studio lunar monitor. Drag the 3D Moon sphere to inspect craters, reveal Apollo landing sites, scrub forward through the year, or toggle a Total Lunar Eclipse.
        </p>
      </div>

      <div className="svs-console reveal">
        <div className="console-controls">
          <div className="control-group">
            <button id="btn-play-phase" className="btn btn-primary btn-sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? '❚❚ Pause Cycle' : '▶ Play Cycle'}
            </button>
            <button
              id="btn-reset-now"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setPlaying(false);
                const now = new Date();
                setBaseDate(now);
                setActiveDate(now);
                setScrubberVal(0);
                setFarActive(false);
                setRot((prev) => ({ ...prev, lat: 0 }));
                animateLonTo(0);
              }}
            >
              ↺ Live Now
            </button>
            <input
              type="date"
              id="date-picker"
              className="cosmic-input"
              aria-label="Pick observation date"
              value={localInputDate(activeDate)}
              onChange={(e) => {
                if (!e.target.value) return;
                const [y, m, d] = e.target.value.split('-').map(Number);
                const next = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
                setBaseDate(next);
                setActiveDate(next);
                setScrubberVal(0);
              }}
            />
          </div>

          <div className="control-group toggles">
            <button
              id="toggle-landmarks"
              className={`chip-toggle${showLandmarks ? ' active' : ''}`}
              onClick={() => setShowLandmarks((v) => !v)}
            >
              Apollo &amp; Craters
            </button>
            <button
              id="toggle-farside"
              className={`chip-toggle${farActive ? ' active' : ''}`}
              onClick={() => {
                const nextFar = !farActive;
                setFarActive(nextFar);
                animateLonTo(nextFar ? 180 : 0);
              }}
            >
              Inspect Far Side
            </button>
            <button
              id="toggle-hemi"
              className={`chip-toggle${southernHemisphere ? ' active' : ''}`}
              onClick={onToggleHemisphere}
            >
              {southernHemisphere ? 'Hemisphere: South' : 'Hemisphere: North'}
            </button>
            <button
              id="toggle-eclipse"
              className={`chip-toggle${eclipseMode ? ' active' : ''}`}
              onClick={() => setEclipseMode((v) => !v)}
            >
              Blood Moon Eclipse
            </button>
          </div>
        </div>

        <div className="scrubber-row">
          <span className="mono-label">-15d</span>
          <input
            type="range"
            id="phase-scrubber"
            min="-15"
            max="15"
            step="0.1"
            value={scrubberVal}
            aria-label="Scrub days from selected date"
            onChange={(e) => {
              const offset = parseFloat(e.target.value);
              setScrubberVal(offset);
              setActiveDate(new Date(baseDate.getTime() + offset * 86400000));
            }}
          />
          <span className="mono-label">+15d</span>
          <span className="scrubber-date" id="scrubber-date-label">
            {activeDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        <div className="svs-viewport">
          <div className="svs-dials">
            <div className="dial-card">
              <svg viewBox="0 0 180 180" className="dial-svg" aria-label="Orbital Position Dial">
                <circle cx="90" cy="90" r="70" stroke="rgba(220,210,255,0.22)" strokeWidth="1" fill="none" />
                <circle cx="90" cy="90" r="56" stroke="rgba(167,139,250,0.16)" strokeWidth="0.8" strokeDasharray="3 4" fill="none" />
                <circle cx="90" cy="90" r="18" fill="url(#earthDialGrad)" stroke="rgba(147,197,253,0.45)" strokeWidth="0.8" />
                <path d="M90 72 A18 18 0 0 0 90 108 Z" fill="rgba(5,10,28,0.65)" />
                <circle cx={dotX.toFixed(1)} cy={dotY.toFixed(1)} r="7" fill="#e6e2ff" stroke="rgba(124,58,237,0.9)" strokeWidth="1.5" />
                <text x="90" y="172" textAnchor="middle" fill="rgba(214,200,255,0.68)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                  ORBIT TOP-DOWN
                </text>
                <defs>
                  <radialGradient id="earthDialGrad" cx="65%" cy="40%">
                    <stop offset="0%" stopColor="#93c5fd" />
                    <stop offset="55%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#1e1b4b" />
                  </radialGradient>
                </defs>
              </svg>
            </div>

            <div className="dial-card">
              <svg viewBox="0 0 180 180" className="dial-svg" aria-label="Position Angle & Libration Dial">
                <circle cx="90" cy="90" r="68" stroke="rgba(220,210,255,0.22)" strokeWidth="1" fill="none" />
                <circle cx="90" cy="90" r="52" stroke="rgba(220,210,255,0.12)" strokeWidth="1" fill="none" />
                <line x1="90" y1="18" x2="90" y2="162" stroke="rgba(220,210,255,0.12)" strokeWidth="0.8" />
                <line x1="18" y1="90" x2="162" y2="90" stroke="rgba(220,210,255,0.12)" strokeWidth="0.8" />
                <g transform={`rotate(${st.posAngle.toFixed(1)} 90 90)`}>
                  <line x1="90" y1="90" x2="90" y2="26" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="90" cy="26" r="3.5" fill="#ddd6fe" />
                </g>
                <circle cx={(90 + st.librationLon * 4.5).toFixed(1)} cy={(90 - st.librationLat * 4.5).toFixed(1)} r="5" fill="#fbbf24" fillOpacity="0.85" />
                <text x="90" y="172" textAnchor="middle" fill="rgba(214,200,255,0.68)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                  LIBRATION / AXIS
                </text>
              </svg>
            </div>
          </div>

          <div className="svs-moon-center">
            <div className="svs-moon-frame" id="svs-moon-frame">
              <div className={`svs-moon-halo${eclipseMode ? ' eclipse-active' : ''}`} id="svs-moon-halo" />
              <InteractiveMoon3D
                id="svs-moon-canvas"
                size={520}
                elongationDeg={eclipseMode ? 180 : st.elongation}
                rotLonDeg={rot.lon + st.librationLon}
                rotLatDeg={rot.lat + st.librationLat}
                southernHemisphere={southernHemisphere}
                eclipse={eclipseMode ? 0.92 : 0}
                earthshine={0.16}
                ready={texturesReady}
                onDrag={(dx, dy) =>
                  setRot((prev) => ({
                    lon: prev.lon - dx * 0.55,
                    lat: Math.max(-65, Math.min(65, prev.lat + dy * 0.45)),
                  }))
                }
              />
              {showLandmarks && (
                <div
                  className="landmarks-layer"
                  id="landmarks-layer"
                  style={{ opacity: isFacingFar ? 0 : 1, pointerEvents: isFacingFar ? 'none' : 'auto' }}
                >
                  {LUNAR_LANDMARKS.map((lm) => (
                    <button
                      key={lm.name}
                      className={`landmark-pin ${lm.type}`}
                      style={{
                        left: `${50 + lm.x * flip * 45}%`,
                        top: `${50 + lm.y * flip * 45}%`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenLandmark(lm);
                      }}
                    >
                      {lm.type === 'apollo' ? `● ${lm.name}` : lm.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="svs-side-caption">
              <span id="svs-view-label">{isFacingFar ? 'Far Side — Hidden From Earth' : 'Near Side — Facing Earth'}</span>
              <span className="sep">•</span>
              <span id="svs-phase-banner">
                {eclipseMode ? 'Total Lunar Eclipse (Blood Moon)' : `${st.phaseName} • ${st.illuminationPct.toFixed(1)}%`}
              </span>
            </div>
          </div>

          <div className="svs-telemetry">
            <div className="telemetry-title">
              <h3>Moon Ephemeris</h3>
              <span id="tel-year-tag">{st.date.getUTCFullYear()}</span>
            </div>
            <dl className="telemetry-list" id="telemetry-list">
              <div><dt>Time</dt><dd>{st.date.toISOString().replace('T', ' ').slice(0, 16)} UT</dd></div>
              <div><dt>Phase</dt><dd>{st.illuminationPct.toFixed(1)}% ({st.isWaxing ? 'Wax' : 'Wan'})</dd></div>
              <div><dt>Age</dt><dd>{st.ageFormatted}</dd></div>
              <div><dt>Diameter</dt><dd>{st.diameterArcsec.toFixed(1)}"</dd></div>
              <div><dt>Distance</dt><dd>{Math.round(st.distanceKm).toLocaleString()} km ({st.distanceEarthRadii.toFixed(1)} R⊕)</dd></div>
              <div><dt>Position</dt><dd>{st.raFormatted} / {st.decFormatted}</dd></div>
              <div><dt>Subsolar</dt><dd>{st.subsolarLon.toFixed(1)}° / {st.subsolarLat.toFixed(1)}°</dd></div>
              <div><dt>Libration</dt><dd>{st.librationLon.toFixed(1)}° / {st.librationLat.toFixed(1)}°</dd></div>
              <div><dt>Pos. Angle</dt><dd>{st.posAngle.toFixed(1)}°</dd></div>
              <div><dt>Zodiac</dt><dd>{st.zodiac.symbol} {st.zodiac.name} {st.zodiac.degree.toFixed(0)}°</dd></div>
            </dl>
            <div className="telemetry-note" style={{ color: specialColor }}>
              {specialNote}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
