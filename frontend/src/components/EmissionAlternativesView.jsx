import React from 'react';
import { ArrowRight, Leaf, Zap, Users2, ShieldCheck } from 'lucide-react';
import GlassCard from './GlassCard';

export default function EmissionAlternativesView({ emissionAlternatives }) {
  if (!emissionAlternatives) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header Overview */}
      <GlassCard radius={20}>
        <div className="p-5">
          <div className="flex items-center gap-2 mb-2 text-white">
            <Leaf className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Low-Emission Transition System</h3>
          </div>
          <p className="text-xs text-white/70 leading-relaxed">
            Tangible, lifestyle-compatible substitutions that reduce municipal smog generation at the source while lowering household utility consumption.
          </p>
        </div>
      </GlassCard>

      {/* Sustainable Substitutions Grid */}
      <GlassCard radius={24}>
        <div className="p-6 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-white/80" aria-hidden="true" />
            <span>Everyday Practice Substitutions &amp; Quantified Savings</span>
          </h4>

          <div className="space-y-3.5">
            {emissionAlternatives.personal_transport_alternatives.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.045] transition-all duration-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/[0.08] text-white border border-white/15 uppercase font-semibold">
                    {item.category}
                  </span>
                  <span className="text-xs font-mono font-semibold text-emerald-400">
                    {item.carbon_and_particulate_savings}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch mb-3">
                  <div className="p-3.5 rounded-xl bg-black/45 border border-rose-500/20">
                    <span className="text-[10px] font-mono text-rose-300 uppercase tracking-wide block mb-1">
                      Baseline High-Emission Practice
                    </span>
                    <p className="text-xs text-white/75">{item.conventional_practice}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/45 border border-emerald-500/25">
                    <span className="text-[10px] font-mono text-emerald-300 uppercase tracking-wide mb-1 flex items-center gap-1">
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      <span>Recommended Clean Substitution</span>
                    </span>
                    <p className="text-xs text-white font-medium">{item.sustainable_alternative}</p>
                  </div>
                </div>

                {item.community_action && (
                  <div className="text-[11px] text-white/60 border-t border-white/[0.07] pt-2.5 flex items-center gap-2">
                    <Users2 className="w-3.5 h-3.5 text-white/70 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="text-white/90">Community Synergy:</strong> {item.community_action}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Energy Conservation & Community Coalition */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard radius={20}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-3 text-white">
              <Zap className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <h4 className="text-xs font-bold uppercase tracking-wider">Peak-Load Grid Decongestion</h4>
            </div>
            <ul className="space-y-2.5 text-xs text-white/75">
              {emissionAlternatives.energy_conservation_actions.map((act, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" aria-hidden="true" />
                  <span className="leading-relaxed">{act}</span>
                </li>
              ))}
            </ul>
          </div>
        </GlassCard>

        <GlassCard radius={20}>
          <div className="p-5">
            <div className="flex items-center gap-2 mb-3 text-white">
              <Users2 className="w-4 h-4 text-white/80" aria-hidden="true" />
              <h4 className="text-xs font-bold uppercase tracking-wider">Neighborhood Coalition Action</h4>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              {emissionAlternatives.neighborhood_collective_impact}
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
