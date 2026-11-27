import { useState } from 'react';
import { Home, Wrench, Shield, Droplets, Fan, CheckCircle2 } from 'lucide-react';
import GlassCard from './GlassCard';

export default function IndoorDefenseView({ indoorDefense }) {
  const [activeTab, setActiveTab] = useState('rooms');

  if (!indoorDefense) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Overall Strategy Header */}
      <GlassCard radius={20}>
        <div className="p-5">
          <div className="flex items-center gap-2 mb-2 text-white">
            <Shield className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Sanctuary Zoning Strategy</h3>
          </div>
          <p className="text-sm text-white/80 leading-relaxed font-normal">
            {indoorDefense.overall_strategy}
          </p>
        </div>
      </GlassCard>

      {/* Monochrome Pill Sub-Tabs */}
      <div className="analysis-tabs" role="tablist" aria-label="Indoor Defense Protocols">
        <button
          id="indoor-tab-rooms"
          type="button"
          role="tab"
          aria-selected={activeTab === 'rooms'}
          aria-controls="indoor-panel-rooms"
          onClick={() => setActiveTab('rooms')}
          className={`analysis-tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Room-by-Room Protocols</span>
        </button>

        <button
          id="indoor-tab-diy"
          type="button"
          role="tab"
          aria-selected={activeTab === 'diy'}
          aria-controls="indoor-panel-diy"
          onClick={() => setActiveTab('diy')}
          className={`analysis-tab-btn ${activeTab === 'diy' ? 'active' : ''}`}
        >
          <Wrench className="w-4 h-4" aria-hidden="true" />
          <span>DIY Corsi-Rosenthal Cleaner Blueprint</span>
        </button>
      </div>

      {/* View 1: Room-by-Room Protocols */}
      {activeTab === 'rooms' && (
        <div
          id="indoor-panel-rooms"
          role="tabpanel"
          aria-labelledby="indoor-tab-rooms"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {indoorDefense.room_protocols.map((room, idx) => (
            <GlassCard key={room.room_name} radius={20}>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-white/[0.07] border border-white/15 flex items-center justify-center text-white font-mono font-bold text-xs">
                      0{idx + 1}
                    </div>
                    <h4 className="text-sm font-bold text-white">{room.room_name}</h4>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-mono text-white/55 uppercase tracking-wider block mb-1">
                    Containment &amp; Air-Lock
                  </span>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {room.containment_protocol}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-black/45 border border-white/[0.08]">
                  <span className="text-[11px] font-mono text-white/80 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Wrench className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    DIY Filtration Hack
                  </span>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {room.diy_air_hack}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-mono text-white/55 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Droplets className="w-3 h-3 text-amber-400" aria-hidden="true" />
                    Humidity &amp; Chemical Toxins
                  </span>
                  <p className="text-xs text-white/60 leading-relaxed">
                    {room.humidity_and_toxin_control}
                  </p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* View 2: DIY Box Fan Cleaner Engineering */}
      {activeTab === 'diy' && (
        <div
          id="indoor-panel-diy"
          role="tabpanel"
          aria-labelledby="indoor-tab-diy"
          className="space-y-4"
        >
          <GlassCard radius={24}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/[0.07] border border-white/15 flex items-center justify-center text-white">
                  <Fan className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Corsi-Rosenthal Box Fan Cleaner Engineering Specification
                  </h4>
                  <p className="text-xs text-white/55 font-mono">
                    Clean Air Delivery Rate (CADR): ~450 CFM | Est. Cost: $65 vs Commercial $450
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-black/55 border border-white/10 whitespace-pre-line font-mono text-[11px] text-white/80 leading-relaxed">
                {indoorDefense.diy_cleaner_guide}
              </div>
            </div>
          </GlassCard>

          <GlassCard radius={20}>
            <div className="p-5">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Optimized Purifier Duty Cycle &amp; Energy Conservation
              </h4>
              <p className="text-xs text-white/75 leading-relaxed">
                {indoorDefense.air_purifier_runtime_schedule}
              </p>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
