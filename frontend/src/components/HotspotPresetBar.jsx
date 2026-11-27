import { PRESET_CITIES, getAqiDotColor } from '../utils/smogPresets';

export default function HotspotPresetBar({ city, onSelectPreset }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="High-Smog Hotspot Presets"
      >
        <span className="text-[11px] font-mono text-white/50 uppercase tracking-wider mr-1">
          High-Smog Hotspots:
        </span>
        {PRESET_CITIES.map((p) => {
          const isSelected = city === p.name;
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectPreset(p)}
              className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all duration-200 ${
                isSelected
                  ? 'bg-white text-black border-white font-semibold shadow-sm'
                  : 'bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.1] hover:text-white hover:border-white/25'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${getAqiDotColor(p.aqi)}`}
                aria-hidden="true"
              />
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
  );
}
