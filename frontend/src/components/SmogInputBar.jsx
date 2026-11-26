import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { Users, Briefcase, HeartPulse, Globe2, ArrowRight, AlertTriangle } from 'lucide-react';
import GlassCard from './GlassCard';

const PRESET_CITIES = [
  { name: 'Delhi-NCR, India', aqi: 425, vertical: 'family' },
  { name: 'Lahore, Pakistan', aqi: 380, vertical: 'commuter' },
  { name: 'Salt Lake City, Utah', aqi: 165, vertical: 'family' },
  { name: 'Central Valley, CA', aqi: 190, vertical: 'senior' },
  { name: 'Beijing, China', aqi: 220, vertical: 'community' },
];

const LIFESTYLES = [
  { id: 'family', label: 'Family & Children', icon: Users, desc: 'Sanctuary nursery, morning school runs' },
  { id: 'commuter', label: 'Daily Commuter', icon: Briefcase, desc: 'High-exposure transit, office sealing' },
  { id: 'senior', label: 'Senior & Fragile Care', icon: HeartPulse, desc: 'Asthma/COPD protection, continuous clean air' },
  { id: 'community', label: 'Community Action', icon: Globe2, desc: 'Neighborhood anti-idling, school buffer pods' },
];

export const SmogInputBar = forwardRef(function SmogInputBar(
  {
    city,
    setCity,
    aqi,
    setAqi,
    lifestyle,
    setLifestyle,
    household,
    setHousehold,
    commute,
    setCommute,
    onGenerate,
    isLoading,
    setIsTyping,
    onShiftContext,
  },
  ref
) {
  const cityInputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focusCity: () => {
      cityInputRef.current?.focus();
      cityInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  }));

  const getAqiDotColor = (val) => {
    if (val <= 100) return 'bg-emerald-400';
    if (val <= 200) return 'bg-amber-400';
    if (val <= 300) return 'bg-orange-400';
    return 'bg-rose-400';
  };

  const getAqiIconColor = (val) => {
    if (val <= 100) return 'text-emerald-400';
    if (val <= 200) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getAqiLabel = (val) => {
    if (val <= 100) return 'Moderate Quality';
    if (val <= 200) return 'Unhealthy for Sensitive Groups';
    if (val <= 300) return 'Very Unhealthy';
    return 'Severe / Hazardous Smog';
  };

  const handlePresetClick = (preset) => {
    setCity(preset.name);
    setAqi(preset.aqi);
    setLifestyle(preset.vertical);
    if (onShiftContext) onShiftContext();
    if (preset.vertical === 'family') {
      setHousehold('Family of 4 with a 4-year-old child and senior grandmother.');
      setCommute('Morning school bus and carpool.');
    } else if (preset.vertical === 'commuter') {
      setHousehold('Single urban professional living in apartment near arterial expressway.');
      setCommute('Public metro rail and 15-minute walking connections.');
    } else if (preset.vertical === 'senior') {
      setHousehold('Elderly couple with mild bronchial sensitivity and asthma.');
      setCommute('Minimal travel; grocery errands twice weekly.');
    } else {
      setHousehold('Community residential block association with 45 families.');
      setCommute('Neighborhood carpooling and school cycling groups.');
    }
  };

  const handleLifestyleClick = (id) => {
    setLifestyle(id);
    if (onShiftContext) onShiftContext();
  };

  return (
    <GlassCard radius={24} blur={24} className="max-w-4xl mx-auto">
      <div className="p-6 md:p-8 space-y-6">
        {/* Top Row: Quick Hotspot Presets & Keyboard Hint */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-white/50 uppercase tracking-wider mr-1">
              High-Smog Hotspots:
            </span>
            {PRESET_CITIES.map((p) => {
              const isSelected = city === p.name;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handlePresetClick(p)}
                  className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
                    isSelected
                      ? 'bg-white text-black border-white font-semibold shadow-sm'
                      : 'bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.1] hover:text-white hover:border-white/25'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${getAqiDotColor(p.aqi)}`} aria-hidden="true" />
                  <span>{p.name.split(',')[0]}</span>
                  <span className={`font-mono text-[11px] ${isSelected ? 'text-black/70' : 'text-white/45'}`}>
                    ({p.aqi})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[11px] text-white/40 font-mono">
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/15 text-white/70 text-[10px]">
              Ctrl+K
            </kbd>
            <span>focus</span>
          </div>
        </div>

        {/* Row 1: City Input & AQI Slider */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7">
            <label
              htmlFor="city-input"
              className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-2"
            >
              Target Urban Region
            </label>
            <input
              ref={cityInputRef}
              id="city-input"
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setIsTyping(true);
              }}
              onFocus={() => setIsTyping(true)}
              onBlur={() => setIsTyping(false)}
              placeholder="e.g. New Delhi, NCR or Salt Lake City, UT"
              className="w-full px-4 py-3 bg-black/55 border border-white/12 rounded-xl text-white placeholder-white/35 focus:outline-none focus:border-white/60 focus:ring-1 focus:ring-white/35 text-sm font-medium transition-all"
            />
          </div>

          <div className="md:col-span-5">
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="aqi-slider"
                className="text-[11px] font-semibold text-white/65 uppercase tracking-wider"
              >
                Ambient AQI Index
              </label>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-0.5 rounded-full border border-white/15 bg-white/[0.06] text-white font-semibold tabular-nums">
                <span className={`w-1.5 h-1.5 rounded-full ${getAqiDotColor(aqi)}`} aria-hidden="true" />
                {aqi} AQI
              </span>
            </div>
            <div className="flex items-center gap-3 pt-2.5">
              <input
                id="aqi-slider"
                type="range"
                min="30"
                max="650"
                value={aqi}
                onChange={(e) => setAqi(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-white"
              />
            </div>
            <div className="text-[11px] text-white/55 mt-1.5 flex items-center gap-1.5">
              <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${getAqiIconColor(aqi)}`} aria-hidden="true" />
              <span>{getAqiLabel(aqi)}</span>
            </div>
          </div>
        </div>

        {/* Lifestyle Defense Context Capsules */}
        <div>
          <label className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-3">
            Select Lifestyle Defense Context
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {LIFESTYLES.map((v) => {
              const Icon = v.icon;
              const isSelected = lifestyle === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleLifestyleClick(v.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between backdrop-blur-md ${
                    isSelected
                      ? 'nav-capsule-active scale-[1.015]'
                      : 'bg-white/[0.025] border-white/[0.08] text-white/60 hover:border-white/25 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon
                      className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-white/50'}`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-white">{v.label}</span>
                  </div>
                  <p className="text-[11px] text-white/50 leading-snug">{v.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Household & Commute Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="household-input"
              className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-2"
            >
              Household Profile &amp; Vulnerabilities
            </label>
            <input
              id="household-input"
              type="text"
              value={household}
              onChange={(e) => {
                setHousehold(e.target.value);
                setIsTyping(true);
              }}
              onFocus={() => setIsTyping(true)}
              onBlur={() => setIsTyping(false)}
              placeholder="e.g. Toddler, senior with COPD, 3-bedroom flat"
              className="w-full px-4 py-2.5 bg-black/55 border border-white/12 rounded-xl text-white placeholder-white/35 focus:outline-none focus:border-white/60 text-xs transition-all"
            />
          </div>
          <div>
            <label
              htmlFor="commute-input"
              className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-2"
            >
              Daily Commute &amp; Transit Mode
            </label>
            <input
              id="commute-input"
              type="text"
              value={commute}
              onChange={(e) => {
                setCommute(e.target.value);
                setIsTyping(true);
              }}
              onFocus={() => setIsTyping(true)}
              onBlur={() => setIsTyping(false)}
              placeholder="e.g. Metro train, walking 15 min, school bus"
              className="w-full px-4 py-2.5 bg-black/55 border border-white/12 rounded-xl text-white placeholder-white/35 focus:outline-none focus:border-white/60 text-xs transition-all"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end items-center pt-1">
          <button
            type="button"
            onClick={onGenerate}
            disabled={isLoading || !city.trim()}
            className="btn-platinum-primary w-full md:w-auto px-7 py-3 rounded-full text-sm disabled:opacity-45 disabled:pointer-events-none flex items-center justify-center gap-2.5"
          >
            <span>{isLoading ? 'Synthesizing Defense Blueprint...' : 'Generate Urban Defense Blueprint'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </GlassCard>
  );
});

export default SmogInputBar;
