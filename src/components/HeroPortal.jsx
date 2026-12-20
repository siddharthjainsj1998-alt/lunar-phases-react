import { useEffect, useRef, useState } from 'react';
import { getLunarState, getUpcomingPhases } from '../lib/astronomy.js';
import { EIGHT_PHASES_GUIDE, SPECIAL_EVENTS_2026 } from '../lib/data.js';
import InteractiveMoon3D from './InteractiveMoon3D.jsx';
import MoonDisc from './MoonDisc.jsx';

const ARCH_OFFSETS = [46, 24, 8, 0, 0, 8, 24, 46];

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smootherstep(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function isoDateKey(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function HeroPortal({ texturesReady, southernHemisphere, onOpenPhase, onNavigate }) {
  const [rot, setRot] = useState({ lon: 0, lat: 0 });
  const nowRef = useRef(new Date());
  const live = getLunarState(nowRef.current);
  const guide = EIGHT_PHASES_GUIDE.find((p) => p.id === live.phaseId) || EIGHT_PHASES_GUIDE[0];
  const upcoming = getUpcomingPhases(nowRef.current);
  const todayKey = isoDateKey(nowRef.current);
  const nextEvent = Object.entries(SPECIAL_EVENTS_2026).find(([k]) => k >= todayKey);

  // Refs for buttery damped scroll portal
  const runwayRef = useRef(null);
  const moonStageRef = useRef(null);
  const mandalaRef = useRef(null);
  const readoutRef = useRef(null);
  const dragHintRef = useRef(null);
  const horizonRef = useRef(null);
  const beamWrapRef = useRef(null);
  const beamRef = useRef(null);
  const projectionRef = useRef(null);
  const progressFillRef = useRef(null);
  const stepLabelRef = useRef(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const moonStage = moonStageRef.current;
    const mandala = mandalaRef.current;
    const readout = readoutRef.current;
    const dragHint = dragHintRef.current;
    const horizon = horizonRef.current;
    const beamWrap = beamWrapRef.current;
    const beam = beamRef.current;
    const projection = projectionRef.current;
    const progressFill = progressFillRef.current;
    const stepLabel = stepLabelRef.current;
    if (!runway || !moonStage || !horizon || !projection) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mandalaGroups = mandala ? mandala.querySelectorAll('g') : [];

    let centerShiftX = 240;
    const measureCenterOffset = () => {
      if (window.innerWidth <= 1024) {
        centerShiftX = 0;
        return;
      }
      const prev = moonStage.style.transform;
      moonStage.style.transform = 'none';
      const r = moonStage.getBoundingClientRect();
      moonStage.style.transform = prev;
      centerShiftX = window.innerWidth * 0.5 - (r.left + r.width * 0.5);
    };

    const clearInlineStyles = () => {
      [moonStage, mandala, readout, dragHint, horizon, beamWrap, beam, projection].forEach((el) => {
        if (el) el.style.cssText = '';
      });
      mandalaGroups.forEach((g) => {
        g.style.animationPlayState = 'running';
      });
      projection.classList.add('is-interactive');
    };

    const readProgress = () => {
      const rect = runway.getBoundingClientRect();
      const scrollable = runway.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return clamp01(-rect.top / scrollable);
    };

    const applyPortal = (p) => {
      const zoomT = smootherstep(clamp01(p / 0.58));
      const readoutFade = smootherstep(clamp01(p / 0.24));
      const mandalaFade = smootherstep(clamp01(p / 0.34));

      const moonScale = 1 + zoomT * 1.65;
      const moonShiftY = zoomT * window.innerHeight * 0.29;
      const moonFadeOut = smootherstep(clamp01((p - 0.38) / 0.28));

      moonStage.style.transform = `translate3d(${(centerShiftX * zoomT).toFixed(2)}px, ${moonShiftY.toFixed(2)}px, 0) scale(${moonScale.toFixed(4)})`;
      moonStage.style.opacity = (1 - moonFadeOut).toFixed(4);
      moonStage.style.pointerEvents = p > 0.14 ? 'none' : 'auto';

      if (mandala) {
        const mOp = 1 - mandalaFade;
        mandala.style.opacity = mOp.toFixed(4);
        mandala.style.transform = `translate3d(0, 0, 0) scale(${(1 + mandalaFade * 0.55).toFixed(4)})`;
        const play = mOp > 0.02 ? 'running' : 'paused';
        mandalaGroups.forEach((g) => {
          g.style.animationPlayState = play;
        });
      }
      if (readout) {
        readout.style.opacity = (1 - readoutFade).toFixed(4);
        readout.style.transform = `translate3d(${(readoutFade * 64).toFixed(2)}px, 0, 0)`;
        readout.style.pointerEvents = p > 0.16 ? 'none' : 'auto';
      }
      if (dragHint) {
        dragHint.style.opacity = (1 - smootherstep(clamp01(p / 0.14))).toFixed(4);
      }

      const horizonT = smootherstep(clamp01((p - 0.26) / 0.42));
      horizon.style.opacity = horizonT.toFixed(4);
      horizon.style.transform = `translate3d(0, ${((1 - horizonT) * 18).toFixed(2)}%, 0) scale(${(1.05 - horizonT * 0.05).toFixed(4)})`;

      const beamT = smootherstep(clamp01((p - 0.42) / 0.34));
      const projT = smootherstep(clamp01((p - 0.50) / 0.42));

      if (beamWrap) beamWrap.style.opacity = beamT.toFixed(4);
      if (beam) beam.style.transform = `translate3d(0, 0, 0) scaleY(${(0.08 + beamT * 0.92).toFixed(4)})`;

      const projY = (1 - projT) * 92;
      const projScale = 0.78 + projT * 0.22;
      const projRotateX = (1 - projT) * 62;
      projection.style.opacity = projT.toFixed(4);
      projection.style.transform = `translate3d(-50%, ${projY.toFixed(2)}px, 0) scale(${projScale.toFixed(4)}) rotateX(${projRotateX.toFixed(2)}deg)`;
      projection.classList.toggle('is-interactive', projT > 0.62);

      if (progressFill) progressFill.style.width = `${(p * 100).toFixed(2)}%`;
      if (stepLabel) {
        if (p < 0.12) stepLabel.textContent = 'Scroll to zoom into the Moon';
        else if (p < 0.40) stepLabel.textContent = 'Descending toward the lunar surface';
        else if (p < 0.68) stepLabel.textContent = 'Lunar horizon reached • Projecting phases';
        else stepLabel.textContent = 'Eight Sacred Phases projected above surface';
      }
    };

    let targetP = 0;
    let currentP = 0;
    let rafId = null;
    let lastFrame = 0;

    const animate = (now) => {
      if (prefersReduced || window.innerWidth <= 1024) {
        rafId = null;
        clearInlineStyles();
        return;
      }
      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 1 / 60;
      lastFrame = now;
      const factor = 1 - Math.exp(-dt * 8.5);
      currentP += (targetP - currentP) * factor;

      if (Math.abs(targetP - currentP) < 0.00035) {
        currentP = targetP;
        applyPortal(currentP);
        rafId = null;
        lastFrame = 0;
        return;
      }
      applyPortal(currentP);
      rafId = requestAnimationFrame(animate);
    };

    const kickLoop = () => {
      targetP = readProgress();
      if (!rafId) {
        lastFrame = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const onResize = () => {
      measureCenterOffset();
      if (prefersReduced || window.innerWidth <= 1024) {
        clearInlineStyles();
      } else {
        targetP = readProgress();
        currentP = targetP;
        applyPortal(currentP);
      }
    };

    measureCenterOffset();
    window.addEventListener('scroll', kickLoop, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    targetP = readProgress();
    currentP = targetP;
    if (prefersReduced || window.innerWidth <= 1024) clearInlineStyles();
    else applyPortal(currentP);

    return () => {
      window.removeEventListener('scroll', kickLoop);
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="moon-portal-runway" id="moon-portal-runway" ref={runwayRef}>
      <div className="moon-portal-sticky" id="moon-portal-sticky">
        <div className="lunar-horizon-backdrop" id="lunar-horizon-backdrop" ref={horizonRef} aria-hidden="true">
          <img src="/assets/earthset-orion.jpg" alt="" className="lunar-horizon-img" />
          <div className="lunar-horizon-atmosphere" />
          <div className="lunar-horizon-rim" />
        </div>

        <div className="projection-beam-wrap" id="projection-beam-wrap" ref={beamWrapRef} aria-hidden="true">
          <div className="projection-beam" ref={beamRef} />
          <div className="projection-emitter" />
        </div>

        <div className="hero-showcase" id="hero-showcase">
          <div className="hero-moon-stage" id="hero-moon-stage" ref={moonStageRef}>
            <svg className="mandala-svg" id="hero-mandala-svg" ref={mandalaRef} viewBox="0 0 560 560" fill="none" aria-hidden="true">
              <g className="mandala-spin-slow">
                <circle cx="280" cy="280" r="248" stroke="rgba(214,200,255,0.22)" strokeWidth="0.9" strokeDasharray="3 6" />
                <circle cx="280" cy="280" r="222" stroke="rgba(214,200,255,0.28)" strokeWidth="0.9" />
                <polygon points="280,58 472,169 472,391 280,502 88,391 88,169" stroke="rgba(214,200,255,0.16)" strokeWidth="0.8" />
                <polygon points="280,58 472,391 88,391" stroke="rgba(214,200,255,0.13)" strokeWidth="0.7" />
                <polygon points="280,502 88,169 472,169" stroke="rgba(214,200,255,0.13)" strokeWidth="0.7" />
                <circle cx="280" cy="58" r="7" fill="#090512" stroke="rgba(228,218,255,0.7)" strokeWidth="1" />
                <circle cx="472" cy="169" r="7" fill="#090512" stroke="rgba(228,218,255,0.7)" strokeWidth="1" />
                <circle cx="472" cy="391" r="7" fill="rgba(230,224,255,0.85)" stroke="rgba(228,218,255,0.8)" strokeWidth="1" />
                <circle cx="280" cy="502" r="7" fill="#090512" stroke="rgba(228,218,255,0.7)" strokeWidth="1" />
                <circle cx="88" cy="391" r="7" fill="#090512" stroke="rgba(228,218,255,0.7)" strokeWidth="1" />
                <circle cx="88" cy="169" r="7" fill="#090512" stroke="rgba(228,218,255,0.7)" strokeWidth="1" />
              </g>
              <g className="mandala-spin-reverse">
                <circle cx="280" cy="280" r="196" stroke="rgba(167,139,250,0.22)" strokeWidth="0.8" />
                <path d="M280 84 L320 240 L476 280 L320 320 L280 476 L240 320 L84 280 L240 240 Z" stroke="rgba(196,181,253,0.15)" strokeWidth="0.8" />
              </g>
            </svg>

            <div className="moon-glow-aura" id="hero-moon-aura" />
            <InteractiveMoon3D
              id="hero-moon-canvas"
              size={420}
              elongationDeg={live.elongation}
              rotLonDeg={rot.lon + live.librationLon}
              rotLatDeg={rot.lat + live.librationLat}
              southernHemisphere={southernHemisphere}
              earthshine={0.18}
              ready={texturesReady}
              onDrag={(dx, dy) =>
                setRot((prev) => ({
                  lon: prev.lon - dx * 0.55,
                  lat: Math.max(-52, Math.min(52, prev.lat + dy * 0.45)),
                }))
              }
            />
            <span className="drag-hint" id="hero-drag-hint" ref={dragHintRef}>
              ✦ Drag to spin 360° • Scroll to land on the Moon
            </span>
          </div>

          <div className="hero-readout" id="hero-readout" ref={readoutRef}>
            <span className="pill-tag" id="hero-live-badge">
              {live.isWaxing ? 'Live • Waxing Cycle' : 'Live • Waning Cycle'}
            </span>
            <h2 className="section-heading" id="hero-phase-name">
              {live.phaseName}
            </h2>
            <p className="hero-phase-copy" id="hero-phase-desc">
              {guide.description}
            </p>

            <div className="hero-stat-grid">
              <div className="mini-stat">
                <span className="stat-label">Illumination</span>
                <strong className="stat-value" id="hero-illum">
                  {live.illuminationPct.toFixed(1)}%
                </strong>
              </div>
              <div className="mini-stat">
                <span className="stat-label">Lunar Age</span>
                <strong className="stat-value" id="hero-age">
                  {live.ageDays.toFixed(1)} days
                </strong>
              </div>
              <div className="mini-stat">
                <span className="stat-label">Distance</span>
                <strong className="stat-value" id="hero-distance">
                  {Math.round(live.distanceKm).toLocaleString()} km
                </strong>
              </div>
              <div className="mini-stat">
                <span className="stat-label">Zodiac Sign</span>
                <strong className="stat-value" id="hero-zodiac">
                  {live.zodiac.symbol} {live.zodiac.name}
                </strong>
              </div>
            </div>

            <div className="upcoming-strip" id="hero-upcoming-strip">
              {upcoming.map((p) => (
                <div className="upcoming-chip" key={p.id}>
                  <span>{p.name}</span>
                  <strong>{p.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong>
                </div>
              ))}
            </div>

            <div className="supermoon-alert" id="supermoon-alert">
              <span className="alert-icon">☾</span>
              <div>
                <strong>Upcoming Highlight:</strong>{' '}
                <span id="supermoon-alert-text">
                  {nextEvent
                    ? `${nextEvent[1].label} — ${nextEvent[0]}`
                    : `Next Full Moon — ${upcoming.find((p) => p.id === 'full')?.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="phase-arch-projection" id="phase-arch-projection" ref={projectionRef}>
          <div className="phase-arch-band" id="phase-arch-band">
            <div className="hologram-scanline" aria-hidden="true" />
            <div className="phase-arch-track" id="phase-arch-track" role="list" aria-label="Eight Major Moon Phases">
              {EIGHT_PHASES_GUIDE.map((p, idx) => (
                <button
                  key={p.id}
                  className={`arch-item${p.id === live.phaseId ? ' is-current' : ''}`}
                  style={{ marginBottom: `${ARCH_OFFSETS[idx]}px` }}
                  role="listitem"
                  title={`Inspect ${p.name}`}
                  onClick={() => onOpenPhase(p)}
                >
                  <MoonDisc elongationDeg={p.elongation} southernHemisphere={southernHemisphere} ready={texturesReady} size={96} />
                  <span>{p.name.replace(' ', '\u00A0')}</span>
                </button>
              ))}
            </div>
            <div className="phase-arch-footer">
              <h3>The Eight Sacred Phases</h3>
              <p>Select any phase above to open its realistic view, orbital angle, and selenophile observing notes.</p>
              <a
                href="#phases-orbit"
                className="btn btn-outline btn-sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('phases-orbit');
                }}
              >
                See Full Orbital Dance
              </a>
            </div>
          </div>
        </div>

        <div className="portal-progress-indicator" id="portal-progress-indicator" aria-hidden="true">
          <span className="portal-step-label" id="portal-step-label" ref={stepLabelRef}>
            Scroll to zoom into the Moon
          </span>
          <div className="portal-progress-track">
            <div className="portal-progress-fill" id="portal-progress-fill" ref={progressFillRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
