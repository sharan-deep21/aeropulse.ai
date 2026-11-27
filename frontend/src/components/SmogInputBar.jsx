import { forwardRef, useImperativeHandle, useRef } from 'react';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import GlassCard from './GlassCard';
import HotspotPresetBar from './HotspotPresetBar';
import {
  LIFESTYLES,
  LIFESTYLE_DEFAULTS,
  getAqiDotColor,
  getAqiIconColor,
  getAqiLabel,
} from '../utils/smogPresets';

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

  const handlePresetClick = (preset) => {
    setCity(preset.name);
    setAqi(preset.aqi);
    setLifestyle(preset.vertical);
    if (onShiftContext) onShiftContext();
    const defaults = LIFESTYLE_DEFAULTS[preset.vertical] || LIFESTYLE_DEFAULTS.community;
    setHousehold(defaults.household);
    setCommute(defaults.commute);
  };

  const handleLifestyleClick = (id) => {
    setLifestyle(id);
    if (onShiftContext) onShiftContext();
  };

  return (
    <GlassCard radius={24} blur={24} className="max-w-4xl mx-auto">
      <div className="p-6 md:p-8 space-y-6">
        {/* Top Row: Quick Hotspot Presets & Keyboard Hint */}
        <HotspotPresetBar city={city} onSelectPreset={handlePresetClick} />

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
                aria-valuemin={30}
                aria-valuemax={650}
                aria-valuenow={aqi}
                aria-valuetext={`${aqi} AQI (${getAqiLabel(aqi)})`}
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
          <span
            id="lifestyle-context-label"
            className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-3"
          >
            Select Lifestyle Defense Context
          </span>
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-3"
            role="radiogroup"
            aria-labelledby="lifestyle-context-label"
          >
            {LIFESTYLES.map((v) => {
              const Icon = v.icon;
              const isSelected = lifestyle === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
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
          {[
            {
              id: 'household-input',
              label: 'Household Profile & Vulnerabilities',
              value: household,
              onChange: setHousehold,
              placeholder: 'e.g. Toddler, senior with COPD, 3-bedroom flat',
            },
            {
              id: 'commute-input',
              label: 'Daily Commute & Transit Mode',
              value: commute,
              onChange: setCommute,
              placeholder: 'e.g. Metro train, walking 15 min, school bus',
            },
          ].map((field) => (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-2"
              >
                {field.label}
              </label>
              <input
                id={field.id}
                type="text"
                value={field.value}
                onChange={(e) => {
                  field.onChange(e.target.value);
                  setIsTyping(true);
                }}
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
                placeholder={field.placeholder}
                className="w-full px-4 py-2.5 bg-black/55 border border-white/12 rounded-xl text-white placeholder-white/35 focus:outline-none focus:border-white/60 text-xs transition-all"
              />
            </div>
          ))}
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
