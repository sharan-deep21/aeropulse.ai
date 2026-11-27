import { useState } from 'react';
import { Clock, ShieldAlert, Copy, Check, SunMedium, Car } from 'lucide-react';
import GlassCard from './GlassCard';

export default function RoutineView({ routine, city, aqi }) {
  const [copied, setCopied] = useState(false);

  if (!routine) return null;

  const handleCopy = () => {
    const text =
      `AeroPulse AI Routine Defense for ${city} (AQI ${aqi}):\n\nOptimal Commute: ${routine.optimal_commute_window}\nSafe Exercise Window: ${routine.safe_exercise_window}\n\nSchedule:\n` +
      routine.daily_routine_timeline
        .map((t) => `• ${t.time_window} [${t.activity_type}]: ${t.actionable_guidance}`)
        .join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRiskBadge = (risk) => {
    switch (risk?.toUpperCase()) {
      case 'SEVERE':
      case 'HIGH':
        return {
          dot: 'bg-rose-400',
          border: 'border-l-rose-400/70',
          badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
        };
      case 'MODERATE':
        return {
          dot: 'bg-amber-400',
          border: 'border-l-amber-400/70',
          badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        };
      case 'LOW':
      default:
        return {
          dot: 'bg-emerald-400',
          border: 'border-l-emerald-400/70',
          badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
        };
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Top Banner: Inversion Warning */}
      <GlassCard radius={18} className="border-l-4 border-l-amber-400/75">
        <div className="p-5 flex items-start gap-3.5">
          <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">
              Diurnal Temperature Inversion Advisory
            </h4>
            <p className="text-xs text-white/75 leading-relaxed">
              {routine.peak_smog_warning}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Highlights: Exercise and Commute Windows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard radius={20}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-2 text-white/65">
              <SunMedium className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Safe Exercise &amp; Outdoor Window
              </span>
            </div>
            <p className="text-lg font-bold text-white tracking-tight">
              {routine.safe_exercise_window}
            </p>
            <p className="text-xs text-white/50 mt-1.5 leading-relaxed">
              Solar heating raises mixing height, temporarily diluting surface particulate density.
            </p>
          </div>
        </GlassCard>

        <GlassCard radius={20}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-2 text-white/65">
              <Car className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Recommended Commute Window
              </span>
            </div>
            <p className="text-lg font-bold text-white tracking-tight">
              {routine.optimal_commute_window}
            </p>
            <p className="text-xs text-white/50 mt-1.5 leading-relaxed">
              Bypasses morning thermal inversion peaks and heavy idling exhaust corridors.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Hourly Timeline Roadmap */}
      <GlassCard radius={24}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/12 flex items-center justify-center">
                <Clock className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Hour-by-Hour Exposure Mitigation Schedule
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="sr-only" aria-live="polite">
                {copied ? 'Defense schedule copied to clipboard.' : ''}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={
                  copied
                    ? 'Defense schedule copied to clipboard'
                    : 'Copy daily defense schedule to clipboard'
                }
                className="flex items-center gap-1.5 text-xs font-medium px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-white/85 transition-colors"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white/70" aria-hidden="true" />
                )}
                <span>{copied ? 'Copied' : 'Copy Schedule'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {routine.daily_routine_timeline.map((slot) => {
              const riskStyle = getRiskBadge(slot.exposure_risk);
              return (
                <div
                  key={`${slot.time_window}-${slot.activity_type}`}
                  className={`p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] border-l-[3px] ${riskStyle.border} hover:bg-white/[0.05] hover:border-white/20 transition-all duration-200`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-white bg-white/[0.08] px-2.5 py-1 rounded-lg border border-white/12 tabular-nums">
                        {slot.time_window}
                      </span>
                      <span className="text-sm font-semibold text-white">{slot.activity_type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-0.5 rounded-full border uppercase font-semibold ${riskStyle.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${riskStyle.dot}`} aria-hidden="true" />
                        {slot.exposure_risk} RISK
                      </span>
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-white/12 bg-white/[0.04] text-white/70 uppercase">
                        {slot.ventilation_status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed mt-2 pl-0.5">
                    {slot.actionable_guidance}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
