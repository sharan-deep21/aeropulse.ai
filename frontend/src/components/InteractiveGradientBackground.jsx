import React from 'react';

/**
 * Ambient background backdrop with calibrated atmospheric gradients.
 */
export default function InteractiveGradientBackground({ severity = 'hazardous' }) {
  const getGlowColor = () => {
    switch (severity) {
      case 'moderate':
        return 'rgba(56, 189, 248, 0.08)'; // sky/cyan
      case 'unhealthy':
        return 'rgba(251, 191, 36, 0.08)'; // amber
      case 'very_unhealthy':
        return 'rgba(244, 63, 94, 0.08)'; // rose
      case 'hazardous':
      default:
        return 'rgba(168, 85, 247, 0.08)'; // purple/haze
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#090a0f]">
      {/* Primary Radial Glow */}
      <div
        className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[650px] rounded-full blur-[140px] transition-all duration-1000"
        style={{ background: getGlowColor() }}
      />
      {/* Secondary Bottom Ambient Glow */}
      <div
        className="absolute -bottom-[20%] right-1/4 w-[700px] h-[500px] rounded-full blur-[130px] opacity-60 transition-all duration-1000"
        style={{ background: 'rgba(45, 212, 191, 0.05)' }}
      />
      {/* Subtle Grid Lattice */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.6) 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />
    </div>
  );
}
