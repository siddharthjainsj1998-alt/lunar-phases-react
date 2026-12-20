import { SELENOPHILE_FACTS } from '../lib/data.js';

export default function SanctuaryFooter({ onNavigate }) {
  const jump = (e, id) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <>
      <section className="content-section sanctuary-section">
        <div className="geometry-duo reveal">
          <div className="geo-circle-card">
            <span className="pill-tag">For Selenophiles</span>
            <h3>Why We Love the Moon</h3>
            <p>
              No celestial body shapes Earth’s soul like Selene. She pulls our oceans twice a day, slows our spin, shelters our axial tilt, and offers a changing silver masterpiece every single night of our lives.
            </p>
            <a href="#current-phase" className="btn btn-outline btn-sm" onClick={(e) => jump(e, 'current-phase')}>
              Watch Live Phase
            </a>
          </div>
          <div className="geo-square-card">
            <span className="pill-tag">Quick Almanac</span>
            <h3>Lunar Vital Statistics</h3>
            <div className="facts-grid">
              {SELENOPHILE_FACTS.map((f) => (
                <div className="fact-box" key={f.label}>
                  <span className="f-label">{f.label}</span>
                  <strong className="f-val">{f.value}</strong>
                  <span className="f-det">{f.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="brand">
              <svg className="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1" strokeOpacity="0.7" />
                <path d="M27.5 16.5a8 8 0 1 0 0 15 6.4 6.4 0 1 1 0-15Z" fill="currentColor" />
              </svg>
              <div className="brand-text">
                <span className="brand-name">SELENE</span>
                <span className="brand-sub">Lunar Observatory</span>
              </div>
            </div>
            <p className="footer-copy">
              Built with React &amp; Vite. Real lunar imagery sourced from NASA Goddard Space Flight Center, Lunar Reconnaissance Orbiter (LRO), NASA/JPL-Caltech, and Orion Artemis public-domain archives.
            </p>
          </div>
          <div className="footer-links">
            <h4>Explore</h4>
            <a href="#home" onClick={(e) => jump(e, 'home')}>Home Observatory</a>
            <a href="#current-phase" onClick={(e) => jump(e, 'current-phase')}>Current Phase</a>
            <a href="#phases-orbit" onClick={(e) => jump(e, 'phases-orbit')}>Phases &amp; Revolution</a>
            <a href="#calendar-journey" onClick={(e) => jump(e, 'calendar-journey')}>Month &amp; Year Journey</a>
            <a href="#moon-history" onClick={(e) => jump(e, 'moon-history')}>History of the Moon</a>
          </div>
          <div className="footer-links">
            <h4>Observing Tip</h4>
            <p className="footer-tip">
              For the sharpest crater detail with binoculars or a telescope, skip the Full Moon and look right along the <strong>terminator shadow line</strong> during First or Last Quarter.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Crafted with cosmic devotion for selenophiles everywhere.</span>
          <span>React + Vite • Meeus Lunar Ephemeris (Client-Side, Live)</span>
        </div>
      </footer>
    </>
  );
}
