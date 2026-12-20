import { useCallback, useEffect, useState } from 'react';
import { EIGHT_PHASES_GUIDE } from './lib/data.js';
import { loadMoonTextures } from './lib/moonRenderer.js';
import UniverseCanvas from './components/UniverseCanvas.jsx';
import Header from './components/Header.jsx';
import HeroPortal from './components/HeroPortal.jsx';
import FourPillars from './components/FourPillars.jsx';
import ObservatorySection from './components/ObservatorySection.jsx';
import OrbitSection from './components/OrbitSection.jsx';
import CalendarSection from './components/CalendarSection.jsx';
import HistorySection from './components/HistorySection.jsx';
import SanctuaryFooter from './components/SanctuaryFooter.jsx';
import DetailModal from './components/DetailModal.jsx';

function formatShortDate(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function App() {
  const [texturesReady, setTexturesReady] = useState(false);
  const [southernHemisphere, setSouthernHemisphere] = useState(false);
  const [modal, setModal] = useState(null);
  const [externalDate, setExternalDate] = useState(null);

  useEffect(() => {
    loadMoonTextures().then(() => setTexturesReady(true));
  }, []);

  // Scroll-reveal observer for static .reveal elements (timeline manages its own React state)
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal:not(.timeline-item)').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const handleNavigate = useCallback((id) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.classList.remove('section-flash');
    void target.offsetWidth;
    target.classList.add('section-flash');
  }, []);

  const openPhaseModal = useCallback((phase) => {
    setModal({
      eyebrow: 'Lunar Phase Guide',
      title: phase.name,
      badge: phase.ageRange,
      elongation: phase.elongation,
      desc: phase.description,
      stats: [
        { label: 'Illumination', value: phase.illumination },
        { label: 'Elongation Angle', value: `${phase.elongation}°` },
        { label: 'Cycle Window', value: phase.ageRange },
        { label: 'Mood', value: phase.tagline },
      ],
      tip: `Selenophile Tip: ${phase.selenophileNote}`,
    });
  }, []);

  const openDateModal = useCallback((date, st, special) => {
    const guide = EIGHT_PHASES_GUIDE.find((p) => p.id === st.phaseId) || EIGHT_PHASES_GUIDE[0];
    setModal({
      eyebrow: formatShortDate(date),
      title: special ? special.label : st.phaseName,
      badge: special ? special.badge : `${st.illuminationPct.toFixed(1)}% Illuminated`,
      elongation: st.elongation,
      eclipse: special && special.type === 'eclipse' ? 0.88 : 0,
      desc: special ? `${special.note} ${guide.description}` : guide.description,
      stats: [
        { label: 'Illumination', value: `${st.illuminationPct.toFixed(1)}%` },
        { label: 'Lunar Age', value: `${st.ageDays.toFixed(1)} days` },
        { label: 'Distance', value: `${Math.round(st.distanceKm).toLocaleString()} km` },
        { label: 'Zodiac', value: `${st.zodiac.symbol} ${st.zodiac.name}` },
      ],
      tip: `Observing Note: ${guide.selenophileNote}`,
      date: new Date(date.getTime()),
    });
  }, []);

  const openLandmarkModal = useCallback((lm) => {
    setModal({
      eyebrow: lm.type === 'apollo' ? 'Apollo Landing Site' : 'Lunar Surface Feature',
      title: lm.name,
      badge: lm.year,
      elongation: 180,
      desc: lm.note,
      stats: [
        { label: 'Classification', value: lm.type.toUpperCase() },
        { label: 'Era / Mission', value: lm.year },
      ],
      tip: 'Tip: Toggle "Apollo & Craters" inside the live observatory to explore other famous near-side features.',
    });
  }, []);

  return (
    <>
      <UniverseCanvas />
      <Header onNavigate={handleNavigate} />

      <main>
        <section id="home" className="hero-section">
          <div className="hero-intro reveal">
            <p className="eyebrow">Welcome To</p>
            <h1 className="hero-title">Selene</h1>
            <p className="hero-subtitle">
              A living lunar observatory for selenophiles. Watch real NASA imagery breathe through every shadow, trace the Moon’s endless orbit across months and years, and relive its violent birth 4.5 billion years ago.
            </p>
            <div className="hero-actions">
              <a
                href="#current-phase"
                className="btn btn-outline"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('current-phase');
                }}
              >
                Inspect Current Phase
              </a>
              <a
                href="#calendar-journey"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('calendar-journey');
                }}
              >
                Explore 2026 Journey
              </a>
            </div>
          </div>

          <HeroPortal
            texturesReady={texturesReady}
            southernHemisphere={southernHemisphere}
            onOpenPhase={openPhaseModal}
            onNavigate={handleNavigate}
          />

          <FourPillars onNavigate={handleNavigate} />
        </section>

        <ObservatorySection
          texturesReady={texturesReady}
          southernHemisphere={southernHemisphere}
          onToggleHemisphere={() => setSouthernHemisphere((v) => !v)}
          externalDate={externalDate}
          onOpenLandmark={openLandmarkModal}
        />

        <OrbitSection
          texturesReady={texturesReady}
          southernHemisphere={southernHemisphere}
          onOpenPhase={openPhaseModal}
        />

        <CalendarSection
          texturesReady={texturesReady}
          southernHemisphere={southernHemisphere}
          onOpenDate={openDateModal}
        />

        <HistorySection />

        <SanctuaryFooter onNavigate={handleNavigate} />
      </main>

      <DetailModal
        modal={modal}
        texturesReady={texturesReady}
        southernHemisphere={southernHemisphere}
        onClose={() => setModal(null)}
        onInspectDate={(dt) => {
          setExternalDate(new Date(dt.getTime()));
          handleNavigate('current-phase');
        }}
      />
    </>
  );
}
