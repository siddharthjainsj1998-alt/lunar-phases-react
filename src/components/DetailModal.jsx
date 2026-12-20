import { useEffect } from 'react';
import MoonDisc from './MoonDisc.jsx';

export default function DetailModal({ modal, texturesReady, southernHemisphere, onClose, onInspectDate }) {
  useEffect(() => {
    if (!modal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modal, onClose]);

  if (!modal) return null;

  return (
    <div
      className="modal-backdrop"
      id="detail-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button className="modal-close" id="modal-close" aria-label="Close popup" onClick={onClose}>
          ×
        </button>
        <div className="modal-body">
          <div className="modal-visual">
            <div id="modal-moon-canvas">
              <MoonDisc
                elongationDeg={modal.elongation}
                southernHemisphere={southernHemisphere}
                eclipse={modal.eclipse || 0}
                ready={texturesReady}
                size={240}
              />
            </div>
            <span className="modal-badge">{modal.badge}</span>
          </div>
          <div className="modal-content">
            <p className="eyebrow">{modal.eyebrow}</p>
            <h3 id="modal-title">{modal.title}</h3>
            <p className="modal-desc">{modal.desc}</p>
            <div className="modal-stats">
              {modal.stats.map((s) => (
                <div className="modal-stat" key={s.label}>
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
            <div className="modal-tip">{modal.tip}</div>
            {modal.date && (
              <div className="modal-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    onInspectDate(modal.date);
                    onClose();
                  }}
                >
                  Inspect This Night in Live Telemetry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
