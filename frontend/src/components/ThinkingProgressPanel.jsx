import { Wind, ShieldCheck, Cpu, Activity, Sparkles } from 'lucide-react';
import GlobeOrb3D from './GlobeOrb3D';

const STAGES = [
  {
    id: 'scanning',
    label: 'Atmospheric Inversion Scan',
    desc: 'Scanning diurnal boundary layer kinetics and municipal PM2.5 telemetry',
    icon: Wind,
  },
  {
    id: 'modeling',
    label: 'Indoor Air Exchange Modeling',
    desc: 'Calculating room-specific CADR, door sweeps, and infiltration vectors',
    icon: ShieldCheck,
  },
  {
    id: 'purifying',
    label: 'Filtration Engineering',
    desc: 'Formulating Corsi-Rosenthal cleaner ratios and active duty schedules',
    icon: Cpu,
  },
  {
    id: 'quantifying',
    label: 'Direct Health Impact Quantification',
    desc: 'Computing personal alveolar PM2.5 lung intake reduction and CO2e saved',
    icon: Activity,
  },
  {
    id: 'synthesizing',
    label: 'Master Blueprint Synthesis',
    desc: 'Harmonizing low-emission routines and community defense protocols',
    icon: Sparkles,
  },
];

export default function ThinkingProgressPanel({
  currentStage = 'scanning',
  progress = 20,
  city = 'Urban Region',
}) {
  const currentStageIndex = Math.max(
    0,
    STAGES.findIndex((s) => s.id === currentStage)
  );
  const activeStage = STAGES[currentStageIndex] || STAGES[0];
  const IconComponent = activeStage.icon;

  return (
    <div
      className="premium-thinking-bar max-w-xl w-full mx-auto"
      role="status"
      aria-live="polite"
    >
      {/* Header Row */}
      <div className="w-full flex items-center justify-between gap-4 mb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/15 flex items-center justify-center">
            <GlobeOrb3D size={28} thinkingStage={currentStage} isInteractive={false} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="thinking-beacon-dot" aria-hidden="true" />
              <span className="text-[11px] font-mono tracking-wider text-white/60 uppercase font-semibold">
                Orchestrating {city}
              </span>
            </div>
            <h4 className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5 mt-0.5">
              <IconComponent className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
              <span>{activeStage.label}</span>
            </h4>
          </div>
        </div>
        <span className="text-xs font-mono font-semibold text-white/80 tabular-nums">
          {Math.round(progress)}%
        </span>
      </div>

      {/* Monochrome Hairline Progress Track */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-label="Defense blueprint generation progress"
        className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden mb-3"
      >
        <div
          className="h-full bg-gradient-to-r from-white/40 to-white transition-all duration-500 ease-out shadow-[0_0_8px_rgba(255,255,255,0.65)]"
          style={{ width: `${Math.min(Math.max(progress, 8), 100)}%` }}
        />
      </div>

      {/* Telemetry Narrative */}
      <p className="w-full text-left text-xs text-white/60 font-mono tracking-tight">
        &gt; {activeStage.desc}...
      </p>

      {/* Subtle Stage Dots */}
      <div className="w-full flex items-center justify-between mt-4 pt-3 border-t border-white/[0.08]">
        {STAGES.map((s, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-1.5 text-[10px] font-mono transition-colors ${
                isDone
                  ? 'text-white'
                  : isCurrent
                  ? 'text-white font-semibold'
                  : 'text-white/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isDone
                    ? 'bg-emerald-400'
                    : isCurrent
                    ? 'bg-white animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.9)]'
                    : 'bg-white/20'
                }`}
              />
              <span className="hidden sm:inline">{s.id.toUpperCase()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
