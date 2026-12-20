import { useEffect, useMemo, useRef, useState } from 'react';
import { getLunarState, normalizeDeg } from '../lib/astronomy.js';
import { EIGHT_PHASES_GUIDE } from '../lib/data.js';
import MoonDisc from './MoonDisc.jsx';

const CX = 470;
const CY = 240;
const RX = 285;
const RY = 138;

function buildTrailPath(deg) {
  if (deg < 0.8) return '';
  const steps = Math.max(8, Math.ceil(deg / 6));
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * deg;
    const th = Math.PI - (a * Math.PI) / 180;
    const x = (CX + Math.cos(th) * RX).toFixed(1);
    const y = (CY + Math.sin(th) * RY).toFixed(1);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return d;
}

export default function OrbitSection({ texturesReady, southernHemisphere, onOpenPhase }) {
  const initialAngle = useMemo(() => getLunarState(new Date()).elongation, []);
  const [angleDeg, setAngleDeg] = useState(initialAngle);
  const [playing, setPlaying] = useState(false);
  const [wheelEnabled, setWheelEnabled] = useState(true);
  const [scrubbing, setScrubbing] = useState(false);

  const svgRef = useRef(null);
  const stageRef = useRef(null);
  const dragActiveRef = useRef(false);
  const animRef = useRef(null);

  // Continuous orbit playback
  useEffect(() => {
    if (!playing) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngleDeg((prev) => normalizeDeg(prev + dt * 28));
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [playing]);

  // Mouse-wheel scroll around the ellipse (passive: false so wheel spins orbit cleanly)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e) => {
      if (!wheelEnabled) return;
      e.preventDefault();
      setPlaying(false);
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      setAngleDeg((prev) => normalizeDeg(prev + delta * 0.18));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [wheelEnabled]);

  const pointerToAngle = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return angleDeg;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return angleDeg;
    const svgP = pt.matrixTransform(ctm.inverse());
    const theta = Math.atan2((svgP.y - CY) / RY, (svgP.x - CX) / RX);
    return normalizeDeg(((Math.PI - theta) * 180) / Math.PI);
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!dragActiveRef.current) return;
      setAngleDeg(pointerToAngle(e.clientX, e.clientY));
    };
    const onUp = () => {
      if (!dragActiveRef.current) return;
      dragActiveRef.current = false;
      setScrubbing(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const startDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPlaying(false);
    dragActiveRef.current = true;
    setScrubbing(true);
    setAngleDeg(pointerToAngle(e.clientX, e.clientY));
  };

  // Current marker coordinates & nearest named phase
  const theta = Math.PI - (angleDeg * Math.PI) / 180;
  const mx = CX + Math.cos(theta) * RX;
  const my = CY + Math.sin(theta) * RY;
  const trailD = buildTrailPath(angleDeg);

  let bestIdx = 0;
  let bestDiff = 999;
  EIGHT_PHASES_GUIDE.forEach((p, idx) => {
    let diff = Math.abs(normalizeDeg(angleDeg - p.elongation));
    if (diff > 180) diff = 360 - diff;
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = idx;
    }
  });
  const activePhase = EIGHT_PHASES_GUIDE[bestIdx];
  const illum = (((1 - Math.cos((angleDeg * Math.PI) / 180)) / 2) * 100).toFixed(1);
  const quarters = ['new', 'first-quarter', 'full', 'last-quarter'].map((id) =>
    EIGHT_PHASES_GUIDE.find((p) => p.id === id)
  );

  return (
    <section id="phases-orbit" className="content-section">
      <div className="section-header reveal">
        <p className="eyebrow">The Moon’s Endless Dance</p>
        <h2 className="section-heading">Phases &amp; Orbital Revolution</h2>
        <p className="section-lead">
          As the Moon orbits Earth every 29.5 days (synodic cycle), the Sun always illuminates half its sphere. What we call a “phase” is simply how much of that sunlit half faces Earth from our vantage point.
        </p>
      </div>

      <div className="orbit-board reveal">
        <div className="orbit-toolbar">
          <div className="control-group">
            <button id="btn-orbit-play" className="btn btn-primary btn-sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? '❚❚ Pause Revolution' : '▶ Animate Revolution'}
            </button>
            <button
              id="btn-orbit-wheel-toggle"
              className={`chip-toggle${wheelEnabled ? ' active' : ''}`}
              title="When active, scrolling over the orbit rotates the Moon around the ellipse"
              onClick={() => setWheelEnabled((v) => !v)}
            >
              {wheelEnabled ? 'Wheel Scroll: On' : 'Wheel Scroll: Off'}
            </button>
          </div>
          <span className="orbit-status">Drag or scroll the orbiter around the ellipse • Click any station</span>
        </div>

        <div className={`orbit-stage${scrubbing ? ' is-scrubbing' : ''}`} id="orbit-stage" ref={stageRef}>
          <div className="orbit-sun-arc" aria-hidden="true">
            <span>S U N &nbsp; R A Y S &nbsp; →</span>
          </div>

          <svg className="orbit-ellipse-svg" id="orbit-ellipse-svg" ref={svgRef} viewBox="0 0 900 480" fill="none">
            <line x1="20" y1="120" x2="880" y2="120" stroke="rgba(253,224,71,0.06)" strokeDasharray="6 10" />
            <line x1="20" y1="240" x2="880" y2="240" stroke="rgba(253,224,71,0.09)" strokeDasharray="6 10" />
            <line x1="20" y1="360" x2="880" y2="360" stroke="rgba(253,224,71,0.06)" strokeDasharray="6 10" />
            <ellipse cx={CX} cy={CY} rx={RX} ry={RY} stroke="rgba(216,204,255,0.45)" strokeWidth="1.4" />
            <ellipse
              id="orbit-hit-ring"
              cx={CX}
              cy={CY}
              rx={RX}
              ry={RY}
              stroke="transparent"
              strokeWidth="34"
              onPointerDown={startDrag}
            />
            <path id="orbit-trail-arc" d={trailD} stroke="#a78bfa" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.82" fill="none" />
            <path d="M510 378 L492 371 L494 385 Z" fill="rgba(216,204,255,0.75)" />
            <g
              id="orbit-live-marker"
              className="orbit-live-marker"
              transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)})`}
              role="slider"
              tabIndex={0}
              aria-label="Moon orbital position (0 to 360 degrees)"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(angleDeg)}
              onPointerDown={startDrag}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  setPlaying(false);
                  setAngleDeg((prev) => normalizeDeg(prev + (e.shiftKey ? 15 : 5)));
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  setPlaying(false);
                  setAngleDeg((prev) => normalizeDeg(prev - (e.shiftKey ? 15 : 5)));
                }
              }}
            >
              <circle className="marker-hit" r="30" fill="transparent" />
              <circle className="marker-pulse" r="21" fill="none" stroke="#a78bfa" strokeWidth="1.4" strokeOpacity="0.55" />
              <circle r="16" fill="#0d0a1a" stroke="#c4b5fd" strokeWidth="2.2" />
              <path d="M0,-16 A16,16 0 0,0 0,16 Z" fill="#f8fafc" />
            </g>
          </svg>

          <div className="orbit-earth" aria-label="Earth">
            <div className="earth-sphere" />
            <span className="earth-label">EARTH</span>
          </div>

          <div id="orbit-stations">
            {EIGHT_PHASES_GUIDE.map((phase, idx) => {
              const stTheta = Math.PI - (phase.elongation * Math.PI) / 180;
              const xPct = ((CX + Math.cos(stTheta) * 335) / 900) * 100;
              const yPct = ((CY + Math.sin(stTheta) * 176) / 480) * 100;
              return (
                <button
                  key={phase.id}
                  className={`orbit-station${idx === bestIdx ? ' active' : ''}`}
                  style={{ left: `${xPct}%`, top: `${yPct}%` }}
                  aria-label={`Select ${phase.name}`}
                  onClick={() => {
                    setPlaying(false);
                    setAngleDeg(phase.elongation);
                  }}
                >
                  <MoonDisc elongationDeg={phase.elongation} southernHemisphere={southernHemisphere} ready={texturesReady} size={76} />
                  <span>{phase.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="orbit-scrubber-row">
          <span className="mono-label">0° New</span>
          <input
            type="range"
            id="orbit-angle-slider"
            min="0"
            max="360"
            step="0.5"
            value={angleDeg}
            aria-label="Scrub Moon angle around the ellipse"
            onChange={(e) => {
              setPlaying(false);
              setAngleDeg(normalizeDeg(parseFloat(e.target.value)));
            }}
          />
          <span className="mono-label">180° Full</span>
          <span className="mono-label">360° New</span>
        </div>

        <div className="orbit-readout-bar">
          <div id="orbit-preview-moon">
            <MoonDisc elongationDeg={angleDeg} southernHemisphere={southernHemisphere} ready={texturesReady} size={110} />
          </div>
          <div className="orbit-readout-info">
            <span className="pill-tag" id="orbit-active-angle">
              Elongation {Math.round(angleDeg)}° • {illum}% Lit
            </span>
            <h3 id="orbit-active-name">{activePhase.name}</h3>
            <p id="orbit-active-desc">
              {activePhase.tagline} — {activePhase.description}
            </p>
          </div>
          <button id="orbit-open-detail" className="btn btn-outline btn-sm" onClick={() => onOpenPhase(activePhase)}>
            Open Full Guide
          </button>
        </div>
      </div>

      <div className="sides-comparison reveal">
        <div className="side-card">
          <div className="side-photo-wrap">
            <img src="/assets/moon-full-nasa.jpg" alt="NASA photo of the Moon's Near Side visible from Earth" loading="lazy" />
          </div>
          <div className="side-copy">
            <span className="pill-tag">Visible From Earth</span>
            <h3>The Near Side</h3>
            <p>
              Wrapped in dark, smooth volcanic basalt plains called <em>maria</em> (“seas”), the Near Side has a thinner crust. Millions of years ago, molten lava flooded giant asteroid basins, creating the iconic lunar face humanity has admired forever.
            </p>
          </div>
        </div>
        <div className="side-card">
          <div className="side-photo-wrap">
            <img src="/assets/moon-far-nasa.jpg" alt="NASA LRO photo of the Moon's Far Side hidden from Earth" loading="lazy" />
          </div>
          <div className="side-copy">
            <span className="pill-tag">Hidden By Tidal Lock</span>
            <h3>The Far Side</h3>
            <p>
              Not actually “dark”—it receives just as much sunlight as the Near Side! Heavily cratered with ancient highlands and a thicker crust, it stayed completely unseen by human eyes until Luna 3 photographed it in 1959.
            </p>
          </div>
        </div>
      </div>

      <div className="fanned-section reveal">
        <p className="eyebrow center">Quick Reference Deck</p>
        <h3 className="section-subheading center">Explore the Four Principal Quarters</h3>
        <div className="fanned-deck" id="fanned-deck">
          {quarters.map((p) => (
            <button key={p.id} className="fan-card" onClick={() => onOpenPhase(p)}>
              <MoonDisc elongationDeg={p.elongation} southernHemisphere={southernHemisphere} ready={texturesReady} size={110} />
              <h4>{p.name}</h4>
              <p>
                {p.illumination} • {p.tagline}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
