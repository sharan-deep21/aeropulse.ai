import React, { useState } from 'react';
import { Clock, ShieldAlert, CheckCircle2, Copy, Check, SunMedium, Car } from 'lucide-react';

export default function RoutineView({ routine, city, aqi }) {
  const [copied, setCopied] = useState(false);

  if (!routine) return null;

  const handleCopy = () => {
    const text = `AeroPulse AI Routine Defense for ${city} (AQI ${aqi}):\n\nOptimal Commute: ${routine.optimal_commute_window}\nSafe Exercise Window: ${routine.safe_exercise_window}\n\nSchedule:\n` +
      routine.daily_routine_timeline.map(t => `• ${t.time_window} [${t.activity_type}]: ${t.actionable_guidance}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getRiskBadge = (risk) => {
    switch (risk?.toUpperCase()) {
      case 'SEVERE':
      case 'HIGH':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'MODERATE':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'LOW':
      default:
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    }
  };

  const getVentilationBadge = (status) => {
    switch (status?.toUpperCase()) {
      case 'SEALED':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      case 'CIRCULATE':
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
      case 'FILTERED_OPEN':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Top Banner: Inversion Warning */}
      <div className="frosted-card rounded-2xl p-5 border-l-4 border-l-amber-500 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-bold text-amber-200 uppercase tracking-wide mb-1">
            Diurnal Temperature Inversion Advisory
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {routine.peak_smog_warning}
          </p>
        </div>
      </div>

      {/* Highlights: Exercise and Commute Windows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="frosted-card rounded-2xl p-5 border border-sky-500/20 bg-sky-500/5">
          <div className="flex items-center gap-2 mb-2 text-sky-400">
            <SunMedium className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Safe Exercise & Outdoor Window</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{routine.safe_exercise_window}</p>
          <p className="text-xs text-slate-400 mt-1">Solar heating raises the mixing height, temporarily diluting particulate density.</p>
        </div>

        <div className="frosted-card rounded-2xl p-5 border border-teal-500/20 bg-teal-500/5">
          <div className="flex items-center gap-2 mb-2 text-teal-400">
            <Car className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Recommended Commute Window</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{routine.optimal_commute_window}</p>
          <p className="text-xs text-slate-400 mt-1">Avoids morning thermal inversion peaks and heavy stop-and-go exhaust idling.</p>
        </div>
      </div>

      {/* Hourly Timeline Roadmap */}
      <div className="frosted-card rounded-3xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-sky-400" />
            <h3 className="text-base font-bold text-slate-100">Hour-by-Hour Exposure Mitigation Schedule</h3>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Schedule'}</span>
          </button>
        </div>

        <div className="space-y-4">
          {routine.daily_routine_timeline.map((slot, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition-all duration-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-lg border border-sky-500/20">
                    {slot.time_window}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">{slot.activity_type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase font-bold ${getRiskBadge(slot.exposure_risk)}`}>
                    {slot.exposure_risk} RISK
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase ${getVentilationBadge(slot.ventilation_status)}`}>
                    {slot.ventilation_status}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mt-2 pl-1">
                {slot.actionable_guidance}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
