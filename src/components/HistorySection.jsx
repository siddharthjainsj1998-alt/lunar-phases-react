import { useEffect, useRef, useState } from 'react';
import { HISTORY_TIMELINE } from '../lib/data.js';

export default function HistorySection() {
  const [expandedIdx, setExpandedIdx] = useState(0);
  const [visibleSet, setVisibleSet] = useState(() => new Set());
  const itemRefs = useRef([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.dataset.idx);
          setVisibleSet((prev) => {
            if (prev.has(idx)) return prev;
            const next = new Set(prev);
            next.add(idx);
            return next;
          });
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08 }
    );
    itemRefs.current.forEach((el) => {
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <section id="moon-history" className="content-section">
      <div className="section-header reveal">
        <p className="eyebrow">4.53 Billion Years of Wonder</p>
        <h2 className="section-heading">History of the Moon</h2>
        <p className="section-lead">
          From a wandering protoplanet colliding with molten early Earth to the luminous natural satellite anchoring our tides, seasons, and poetry.
        </p>
      </div>

      <div className="history-hero-grid reveal">
        <figure className="history-photo-card">
          <img src="/assets/giant-impact-nasa.jpg" alt="NASA/JPL visualization of a giant planetary collision" loading="lazy" />
          <figcaption>
            <strong>The Giant Impact Era (~4.53 Ga)</strong>
            <span>NASA / JPL-Caltech concept illustrating a colossal high-speed collision between young rocky worlds, throwing glowing debris rings into orbit.</span>
          </figcaption>
        </figure>
        <figure className="history-photo-card">
          <img src="/assets/earthset-orion.jpg" alt="Earth setting behind the cratered Moon photographed by NASA Orion" loading="lazy" />
          <figcaption>
            <strong>Earth &amp; Moon Today</strong>
            <span>Captured by NASA’s Orion spacecraft: our fragile blue world peeking over the ancient, crater-scarred lunar horizon.</span>
          </figcaption>
        </figure>
      </div>

      <div className="timeline" id="history-timeline">
        {HISTORY_TIMELINE.map((chapter, idx) => {
          const isOpen = expandedIdx === idx;
          const isVisible = visibleSet.has(idx);
          return (
            <article
              key={chapter.era}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              data-idx={idx}
              className={`timeline-item reveal${isVisible ? ' visible' : ''}${isOpen ? ' expanded' : ''}`}
              onClick={() => setExpandedIdx(isOpen ? -1 : idx)}
            >
              <div className="tl-top">
                <span className="tl-era">{chapter.era}</span>
                <span className="tl-tag">{chapter.tag}</span>
              </div>
              <h3>{chapter.title}</h3>
              <p className="tl-sub">{chapter.subtitle}</p>
              <p className="tl-summary">{chapter.summary}</p>
              <div className="tl-expand">
                <p>{chapter.details}</p>
                <span className="tl-metric">✦ {chapter.metric}</span>
              </div>
              <span className="tl-hint">Click to expand full cosmic chapter ▾</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
