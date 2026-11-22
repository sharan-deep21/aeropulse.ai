import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Activity, ShieldCheck, Heart, Sparkles, Download, Trees } from 'lucide-react';

export default function ImpactMetricsView({ impactMetrics, city, aqi, blueprint }) {
  useEffect(() => {
    // Launch celebratory confetti for proactive air quality stewardship
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#38bdf8', '#2dd4bf', '#34d399', '#ffffff'],
      });
    } catch {
      // In non-canvas test environments, ignore
    }
  }, []);

  if (!impactMetrics) return null;

  const handleDownload = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blueprint, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `AeroPulse-Defense-${city.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* 4 Quantitative Impact Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="frosted-card rounded-2xl p-5 border border-sky-500/20 bg-sky-500/5 text-center">
          <div className="w-8 h-8 rounded-full bg-sky-500/10 text-sky-400 mx-auto mb-2 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-2xl md:text-3xl font-extrabold text-sky-400 font-mono">
            -{impactMetrics.estimated_pm25_inhalation_reduction_percent}%
          </p>
          <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mt-1">
            PM2.5 Lung Intake Cut
          </span>
          <p className="text-[10px] text-slate-500 mt-1">Alveolar particulate deposition prevented</p>
        </div>

        {/* Metric 2 */}
        <div className="frosted-card rounded-2xl p-5 border border-emerald-500/20 bg-emerald-500/5 text-center">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 mx-auto mb-2 flex items-center justify-center">
            <Trees className="w-4 h-4" />
          </div>
          <p className="text-2xl md:text-3xl font-extrabold text-emerald-400 font-mono">
            {impactMetrics.daily_carbon_saved_kg} <span className="text-sm font-normal text-slate-300">kg</span>
          </p>
          <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mt-1">
            Daily CO2e Offset
          </span>
          <p className="text-[10px] text-slate-500 mt-1">Household emission footprint reduction</p>
        </div>

        {/* Metric 3 */}
        <div className="frosted-card rounded-2xl p-5 border border-teal-500/20 bg-teal-500/5 text-center">
          <div className="w-8 h-8 rounded-full bg-teal-500/10 text-teal-400 mx-auto mb-2 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <p className="text-2xl md:text-3xl font-extrabold text-teal-300 font-mono">
            +{impactMetrics.clean_air_hours_gained} <span className="text-sm font-normal text-slate-300">hrs</span>
          </p>
          <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mt-1">
            Clean Air Exposure
          </span>
          <p className="text-[10px] text-slate-500 mt-1">Positive pressure sanctuary duration</p>
        </div>

        {/* Metric 4 */}
        <div className="frosted-card rounded-2xl p-5 border border-purple-500/20 bg-purple-500/5 text-center">
          <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 mx-auto mb-2 flex items-center justify-center">
            <Heart className="w-4 h-4" />
          </div>
          <p className="text-xl md:text-2xl font-bold text-purple-300 font-mono mt-1">
            {impactMetrics.respiratory_risk_reduction_level}
          </p>
          <span className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mt-1">
            Health Risk Mitigation
          </span>
          <p className="text-[10px] text-slate-500 mt-1">Bronchial inflammation defense tier</p>
        </div>
      </div>

      {/* Impact Explanation Synthesis Narrative */}
      <div className="frosted-card rounded-3xl p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" />
            Direct Impact & Health Consequence Analysis
          </h4>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Export JSON Blueprint</span>
          </button>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed font-sans">
          {impactMetrics.impact_summary}
        </p>
      </div>
    </div>
  );
}
