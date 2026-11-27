import { useEffect, useRef } from 'react';
import { mountOrbFlowCanvas } from '../utils/orbFlowEngine';

const DEFAULT_ORB_FLOW_CONFIG = {
  numLatitudeLines: 14,
  numFlowLines: 52,
  particlesPerLine: 4,
  orbRadiusPx: 155,
  orbColor: '#ffffff',
  flowColor: '#d4d4d8',
  orbRotationSpeed: 0.14,
  orbPoleSpeed: 0.045,
  lineWidth: 0.75,
  particleSize: 2.2,
  floatAmplitude: 6,
  floatSpeed: 1.0,
  driftAmplitude: 0.12,
  enableMouseInteraction: true,
  attractRadius: 110,
  pushRadius: 180,
  enableClickEffects: true,
  enablePokeEffects: true,
  pokeAmplitudePx: 10,
  pokeDuration: 2.6,
  maxPokes: 3,
  showCenterField: true,
};

/**
 * OrbFlowBackground — Fluid Atmospheric Particle Field & Orbital Wave Engine
 */
export default function OrbFlowBackground({ className = '', style = {}, ...configProps }) {
  const canvasRef = useRef(null);
  const configRef = useRef({ ...DEFAULT_ORB_FLOW_CONFIG, ...configProps });

  useEffect(() => {
    configRef.current = { ...DEFAULT_ORB_FLOW_CONFIG, ...configProps };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    return mountOrbFlowCanvas(canvas, configRef);
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
      style={{ zIndex: -1, ...style }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
