import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Activity, ShieldCheck, Heart, Sparkles, Download, Trees } from 'lucide-react';
import GlassCard from './GlassCard';

export default function ImpactMetricsView({ impactMetrics, city, blueprint }) {
  useEffect(() => {
    try {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#ffffff', '#e4e4e7', '#a1a1aa', '#34d399'],
      });
    } catch {
      // Safe fallback in headless test environments
    }
  }, []);

  if (!impactMetrics) return null;

  const handleDownload = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blueprint, null, 2));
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
        <GlassCard radius={20}>
          <div className="p-5 text-center">
            <div className="w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 mx-auto mb-2.5 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
            <p className="text-2xl md:text-3xl font-extrabold text-white font-mono tabular-nums">
              -{impactMetrics.estimated_pm25_inhalation_reduction_percent}%
            </p>
            <span className="text-[11px] font-semibold text-white/75 uppercase tracking-wider block mt-1.5">
              PM2.5 Lung Intake Cut
            </span>
            <p className="text-[10px] text-white/45 mt-1">Alveolar particulate deposition prevented</p>
          </div>
        </GlassCard>

        <GlassCard radius={20}>
          <div className="p-5 text-center">
            <div className="w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 mx-auto mb-2.5 flex items-center justify-center">
              <Trees className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
            <p className="text-2xl md:text-3xl font-extrabold text-white font-mono tabular-nums">
              {impactMetrics.daily_carbon_saved_kg}{' '}
              <span className="text-sm font-normal text-white/60">kg</span>
            </p>
            <span className="text-[11px] font-semibold text-white/75 uppercase tracking-wider block mt-1.5">
              Daily CO2e Offset
            </span>
            <p className="text-[10px] text-white/45 mt-1">Household emission footprint reduction</p>
          </div>
        </GlassCard>

        <GlassCard radius={20}>
          <div className="p-5 text-center">
            <div className="w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 mx-auto mb-2.5 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <p className="text-2xl md:text-3xl font-extrabold text-white font-mono tabular-nums">
              +{impactMetrics.clean_air_hours_gained}{' '}
              <span className="text-sm font-normal text-white/60">hrs</span>
            </p>
            <span className="text-[11px] font-semibold text-white/75 uppercase tracking-wider block mt-1.5">
              Clean Air Exposure
            </span>
            <p className="text-[10px] text-white/45 mt-1">Positive pressure sanctuary duration</p>
          </div>
        </GlassCard>

        <GlassCard radius={20}>
          <div className="p-5 text-center">
            <div className="w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 mx-auto mb-2.5 flex items-center justify-center">
              <Heart className="w-4 h-4 text-rose-400" aria-hidden="true" />
            </div>
            <p className="text-xl md:text-2xl font-bold text-white font-mono mt-1">
              {impactMetrics.respiratory_risk_reduction_level}
            </p>
            <span className="text-[11px] font-semibold text-white/75 uppercase tracking-wider block mt-1.5">
              Health Risk Mitigation
            </span>
            <p className="text-[10px] text-white/45 mt-1">Bronchial inflammation defense tier</p>
          </div>
        </GlassCard>
      </div>

      {/* Direct Impact Explanation Narrative */}
      <GlassCard radius={24}>
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-white/80" aria-hidden="true" />
              <span>Direct Impact &amp; Health Consequence Analysis</span>
            </h4>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.12] text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON Blueprint</span>
            </button>
          </div>

          <p className="text-sm text-white/80 leading-relaxed font-normal">
            {impactMetrics.impact_summary}
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
