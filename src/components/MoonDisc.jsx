import { useEffect, useRef } from 'react';
import { renderPhaseDisc } from '../lib/moonRenderer.js';

export default function MoonDisc({
  elongationDeg,
  southernHemisphere = false,
  eclipse = 0,
  earthshine = 0.15,
  size = 96,
  ready = true,
  className = '',
}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || !ready) return;
    renderPhaseDisc(ref.current, elongationDeg, {
      southernHemisphere,
      eclipse,
      earthshine,
    });
  }, [elongationDeg, southernHemisphere, eclipse, earthshine, ready]);

  return <canvas ref={ref} width={size} height={size} className={className} />;
}
