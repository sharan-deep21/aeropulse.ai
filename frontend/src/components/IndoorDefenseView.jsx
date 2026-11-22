import React, { useState } from 'react';
import { Home, Wrench, Shield, Droplets, Fan, CheckCircle2 } from 'lucide-react';

export default function IndoorDefenseView({ indoorDefense }) {
  const [activeTab, setActiveTab] = useState('rooms'); // 'rooms' | 'diy'

  if (!indoorDefense) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Overall Strategy Header */}
      <div className="frosted-card rounded-2xl p-5 border border-sky-500/20 bg-sky-500/5">
        <div className="flex items-center gap-2 mb-2 text-sky-400">
          <Shield className="w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Sanctuary Zoning Strategy</h3>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-medium">
          {indoorDefense.overall_strategy}
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('rooms')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'rooms'
              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Room-by-Room Protocols</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('diy')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'diy'
              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>DIY Corsi-Rosenthal Cleaner Blueprint</span>
        </button>
      </div>

      {/* View 1: Room-by-Room Protocols */}
      {activeTab === 'rooms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {indoorDefense.room_protocols.map((room, idx) => (
            <div
              key={idx}
              className="frosted-card rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all duration-300 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-xs">
                    0{idx + 1}
                  </div>
                  <h4 className="text-sm font-bold text-slate-100">{room.room_name}</h4>
                </div>
              </div>

              {/* Containment */}
              <div>
                <span className="text-[11px] font-mono text-sky-400 uppercase tracking-wider block mb-1">
                  Containment & Air-Lock
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {room.containment_protocol}
                </p>
              </div>

              {/* DIY Hack */}
              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-[11px] font-mono text-teal-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                  <Wrench className="w-3 h-3" /> DIY Filtration Hack
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {room.diy_air_hack}
                </p>
              </div>

              {/* Humidity & VOC */}
              <div>
                <span className="text-[11px] font-mono text-amber-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                  <Droplets className="w-3 h-3" /> Humidity & Chemical Toxins
                </span>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {room.humidity_and_toxin_control}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View 2: DIY Box Fan Cleaner Engineering */}
      {activeTab === 'diy' && (
        <div className="space-y-6">
          <div className="frosted-card rounded-3xl p-6 border border-teal-500/30 bg-teal-500/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300">
                <Fan className="w-6 h-6 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-100">
                  Corsi-Rosenthal Box Fan Cleaner Engineering Specification
                </h4>
                <p className="text-xs text-teal-300 font-mono">
                  Clean Air Delivery Rate (CADR): ~450 CFM | Cost: ~$65 vs Commercial $450
                </p>
              </div>
            </div>

            <div className="prose prose-invert max-w-none text-xs text-slate-300 leading-relaxed space-y-4">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 whitespace-pre-line font-mono text-[11px] text-slate-300">
                {indoorDefense.diy_cleaner_guide}
              </div>
            </div>
          </div>

          {/* Purifier Schedule Card */}
          <div className="frosted-card rounded-2xl p-5 border border-white/10">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Optimized Purifier Duty Cycle & Energy Conservation
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {indoorDefense.air_purifier_runtime_schedule}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
