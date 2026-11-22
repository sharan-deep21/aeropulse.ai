import React from 'react';
import { ArrowRight, Leaf, Zap, Users2, ShieldCheck } from 'lucide-react';

export default function EmissionAlternativesView({ emissionAlternatives }) {
  if (!emissionAlternatives) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header Overview */}
      <div className="frosted-card rounded-2xl p-5 border border-emerald-500/20 bg-emerald-500/5">
        <div className="flex items-center gap-2 mb-2 text-emerald-400">
          <Leaf className="w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Low-Emission Transition System</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Tangible, lifestyle-compatible substitutions that reduce municipal smog generation at the source while cutting household utility expenditure.
        </p>
      </div>

      {/* Sustainable Substitutions Grid */}
      <div className="frosted-card rounded-3xl p-6 border border-white/10 space-y-4">
        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Everyday Practice Substitutions & Quantified Savings
        </h4>

        <div className="space-y-3">
          {emissionAlternatives.personal_transport_alternatives.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-white/15 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase font-semibold">
                  {item.category}
                </span>
                <span className="text-xs font-mono font-bold text-teal-300">
                  {item.carbon_and_particulate_savings}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center mb-3">
                <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15">
                  <span className="text-[10px] font-mono text-rose-400 uppercase tracking-wide block mb-1">
                    Baseline High-Emission Practice
                  </span>
                  <p className="text-xs text-slate-300">{item.conventional_practice}</p>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wide block mb-1 flex items-center gap-1">
                    <ArrowRight className="w-3 h-3" /> Recommended Clean Substitution
                  </span>
                  <p className="text-xs text-slate-100 font-medium">{item.sustainable_alternative}</p>
                </div>
              </div>

              {item.community_action && (
                <div className="text-[11px] text-slate-400 border-t border-white/5 pt-2 flex items-center gap-1.5">
                  <Users2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span><strong>Community Synergy:</strong> {item.community_action}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Energy Conservation Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="frosted-card rounded-2xl p-5 border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center gap-2 mb-3 text-amber-400">
            <Zap className="w-5 h-5" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Peak-Load Grid Decongestions</h4>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {emissionAlternatives.energy_conservation_actions.map((act, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Neighborhood Collective Impact */}
        <div className="frosted-card rounded-2xl p-5 border border-sky-500/20 bg-sky-500/5">
          <div className="flex items-center gap-2 mb-3 text-sky-400">
            <Users2 className="w-5 h-5" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Neighborhood Coalition Action</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {emissionAlternatives.neighborhood_collective_impact}
          </p>
        </div>
      </div>
    </div>
  );
}
