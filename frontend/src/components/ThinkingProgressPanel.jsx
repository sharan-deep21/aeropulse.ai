import React from 'react';
import { Cpu, Wind, ShieldCheck, Activity, Sparkles } from 'lucide-react';

const STAGES = [
  {
    id: 'scanning',
    label: 'Atmospheric Inversion Scan',
    desc: 'Analyzing diurnal boundary layer kinetics & municipal PM2.5 telemetry',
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
    desc: 'Formulating Corsi-Rosenthal cleaner ratios & active filtration cycles',
    icon: Cpu,
  },
  {
    id: 'quantifying',
    label: 'Epidemiological Impact Quantification',
    desc: 'Computing personal alveolar PM2.5 lung intake reduction & CO2e saved',
    icon: Activity,
  },
  {
    id: 'synthesizing',
    label: 'Master Blueprint Synthesis',
    desc: 'Harmonizing low-emission routines and community defense protocols',
    icon: Sparkles,
  },
];

export default function ThinkingProgressPanel({ currentStage = 'scanning', progress = 35 }) {
  const currentStageIndex = STAGES.findIndex((s) => s.id === currentStage);
  const activeStage = STAGES[currentStageIndex] || STAGES[0];
  const IconComponent = activeStage.icon;

  return (
    <div
      className="frosted-capsule rounded-2xl p-6 max-w-xl mx-auto shadow-2xl border border-sky-500/20 animate-fade-in"
      role="status"
      aria-live="polite"
    >
      {/* Header telemetry */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 animate-pulse">
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono tracking-wider text-sky-400 font-semibold uppercase">
                Autonomous GenAI Defense Agent
              </span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <h4 className="text-sm font-semibold text-slate-100">{activeStage.label}</h4>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono text-slate-400">{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-sky-500 via-teal-400 to-emerald-400 transition-all duration-500 ease-out"
          style={{ width: `${Math.min(Math.max(progress, 5), 100)}%` }}
        />
      </div>

      {/* Dynamic Descriptive Telemetry */}
      <p className="text-xs text-slate-300 font-mono tracking-tight leading-relaxed">
        &gt; {activeStage.desc}...
      </p>

      {/* Stage indicators */}
      <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-800/80">
        {STAGES.map((s, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-1.5 text-[10px] font-mono transition-colors duration-300 ${
                isDone
                  ? 'text-emerald-400'
                  : isCurrent
                  ? 'text-sky-300 font-semibold'
                  : 'text-slate-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isDone ? 'bg-emerald-400' : isCurrent ? 'bg-sky-400 animate-pulse' : 'bg-slate-700'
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
