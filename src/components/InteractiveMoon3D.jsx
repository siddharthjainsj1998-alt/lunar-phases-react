import { useEffect, useRef } from 'react';
import { renderInteractiveMoon } from '../lib/moonRenderer.js';

export default function InteractiveMoon3D({
  id,
  size = 420,
  elongationDeg,
  rotLonDeg,
  rotLatDeg,
  southernHemisphere = false,
  eclipse = 0,
  earthshine = 0.16,
  ready = true,
  title = 'Drag to rotate the 3D Moon around to its Far Side',
  onDrag,
}) {
  const canvasRef = useRef(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    if (!canvasRef.current || !ready) return;
    renderInteractiveMoon(canvasRef.current, {
      elongationDeg,
      rotLonDeg,
      rotLatDeg,
      southernHemisphere,
      eclipse,
      earthshine,
    });
  }, [elongationDeg, rotLonDeg, rotLatDeg, southernHemisphere, eclipse, earthshine, ready]);

  const handlePointerDown = (e) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore capture errors */
    }
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active || !onDrag) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    onDrag(dx, dy);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <canvas
      ref={canvasRef}
      id={id}
      width={size}
      height={size}
      className="interactive-moon-canvas"
      title={title}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  );
}
