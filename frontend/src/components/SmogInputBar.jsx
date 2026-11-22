import React from 'react';
import { Users, Briefcase, HeartPulse, Globe2, Sparkles, AlertTriangle } from 'lucide-react';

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

export default function SmogInputBar({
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
}) {
  const getAqiColor = (val) => {
    if (val <= 100) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (val <= 200) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    if (val <= 300) return 'text-orange-400 border-orange-500/30 bg-orange-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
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

  return (
    <div className="frosted-capsule rounded-3xl p-6 md:p-8 max-w-4xl mx-auto shadow-2xl border border-white/10 transition-all duration-300">
      {/* Quick City Presets */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mr-1">
          High-Smog Hotspots:
        </span>
        {PRESET_CITIES.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => handlePresetClick(p)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
              city === p.name
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/50 shadow-sm shadow-sky-500/20'
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            {p.name.split(',')[0]} <span className="font-mono text-[11px] opacity-75">({p.aqi})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-6">
        {/* City Input */}
        <div className="md:col-span-7">
          <label htmlFor="city-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Target Urban Region
          </label>
          <input
            id="city-input"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onFocus={() => setIsTyping(true)}
            onBlur={() => setIsTyping(false)}
            placeholder="e.g. New Delhi, NCR or Salt Lake City, UT"
            className="w-full px-4 py-3 bg-slate-900/80 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400/80 focus:ring-1 focus:ring-sky-400 text-sm font-medium"
          />
        </div>

        {/* AQI Slider / Display */}
        <div className="md:col-span-5">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="aqi-slider" className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Ambient AQI Index
            </label>
            <span className={`text-xs font-mono px-2.5 py-0.5 rounded-full border font-bold ${getAqiColor(aqi)}`}>
              {aqi} AQI
            </span>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <input
              id="aqi-slider"
              type="range"
              min="30"
              max="650"
              value={aqi}
              onChange={(e) => setAqi(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{getAqiLabel(aqi)}</span>
          </div>
        </div>
      </div>

      {/* Lifestyle Vertical Selector (Gradient Menu Capsules) */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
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
                onClick={() => setLifestyle(v.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? 'nav-capsule-active scale-[1.02]'
                    : 'bg-slate-900/60 border-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-sky-400' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-100">{v.label}</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">{v.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Household and Commute Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label htmlFor="household-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Household Profile & Vulnerabilities
          </label>
          <input
            id="household-input"
            type="text"
            value={household}
            onChange={(e) => setHousehold(e.target.value)}
            onFocus={() => setIsTyping(true)}
            onBlur={() => setIsTyping(false)}
            placeholder="e.g. Toddler, senior with COPD, 3-bedroom flat"
            className="w-full px-4 py-2.5 bg-slate-900/80 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400/80 text-xs"
          />
        </div>
        <div>
          <label htmlFor="commute-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Daily Commute & Transit Mode
          </label>
          <input
            id="commute-input"
            type="text"
            value={commute}
            onChange={(e) => setCommute(e.target.value)}
            onFocus={() => setIsTyping(true)}
            onBlur={() => setIsTyping(false)}
            placeholder="e.g. Metro train, walking 15 min, school bus"
            className="w-full px-4 py-2.5 bg-slate-900/80 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400/80 text-xs"
          />
        </div>
      </div>

      {/* Submit Action */}
      <div className="flex justify-end items-center gap-4 pt-2">
        <button
          type="button"
          onClick={onGenerate}
          disabled={isLoading || !city.trim()}
          className="w-full md:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-teal-400 to-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2.5"
        >
          <Sparkles className="w-4 h-4 text-slate-950 animate-spin" style={{ animationDuration: '4s' }} />
          <span>{isLoading ? 'Synthesizing Defense Blueprint...' : 'Generate Urban Defense Blueprint'}</span>
        </button>
      </div>
    </div>
  );
}
