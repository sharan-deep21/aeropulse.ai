import { Shield, Activity, Leaf, Clock, Zap } from 'lucide-react';
import GlassCard from './GlassCard';
import GlobeOrb3D from './GlobeOrb3D';
import RoutineView from './RoutineView';
import IndoorDefenseView from './IndoorDefenseView';
import EmissionAlternativesView from './EmissionAlternativesView';
import ImpactMetricsView from './ImpactMetricsView';
import { getAqiDotColor } from '../utils/defenseApi';

const TABS = [
  { id: 'routine', label: 'Routine Schedule', icon: Clock },
  { id: 'indoor', label: 'Indoor Defense', icon: Shield },
  { id: 'emissions', label: 'Emission Alternatives', icon: Leaf },
  { id: 'impact', label: 'Direct Impact', icon: Activity },
];

export default function BlueprintWorkspace({
  blueprint,
  resultsRef,
  activeTab,
  setActiveTab,
  onOpenCrisis,
}) {
  if (!blueprint) return null;

  return (
    <section
      ref={resultsRef}
      className="document-workspace space-y-6 pt-24 workspace-enter"
      aria-label="Generated Urban Air Defense Blueprint"
    >
      {/* Header Summary Glass Panel */}
      <GlassCard radius={24} blur={24}>
        <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <div className="shrink-0 hidden sm:block">
              <GlobeOrb3D
                size={92}
                selectedCity={blueprint.city_or_region}
                aqi={blueprint.baseline_aqi}
                isInteractive={true}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-white/60 font-semibold">
                  Active Defense Blueprint
                </span>
                <span className="text-white/30">•</span>
                <span className="text-xs font-mono text-white/75 capitalize">
                  {blueprint.lifestyle_vertical} vertical
                </span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                {blueprint.city_or_region}
              </h2>
              <p className="text-xs text-white/70 mt-1.5 max-w-2xl leading-relaxed">
                {blueprint.executive_summary}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 self-end md:self-center">
            <div className="text-right">
              <span className="text-[10px] font-mono text-white/50 uppercase tracking-wider block">
                Baseline Severity
              </span>
              <span className="inline-flex items-center gap-1.5 text-lg font-mono font-bold text-white tabular-nums">
                <span
                  className={`w-2 h-2 rounded-full ${getAqiDotColor(blueprint.baseline_aqi)}`}
                  aria-hidden="true"
                />
                {blueprint.baseline_aqi} AQI
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenCrisis}
              className="btn-platinum-primary px-4 py-2.5 rounded-full text-xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simulate Crisis</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Floating Pill Tab Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="analysis-tabs" role="tablist" aria-label="Defense Blueprint Sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`analysis-tab-btn ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="outline-none"
      >
        {activeTab === 'routine' && (
          <RoutineView
            routine={blueprint.routine}
            city={blueprint.city_or_region}
            aqi={blueprint.baseline_aqi}
          />
        )}

        {activeTab === 'indoor' && (
          <IndoorDefenseView indoorDefense={blueprint.indoor_defense} />
        )}

        {activeTab === 'emissions' && (
          <EmissionAlternativesView emissionAlternatives={blueprint.emission_alternatives} />
        )}

        {activeTab === 'impact' && (
          <ImpactMetricsView
            impactMetrics={blueprint.impact_metrics}
            city={blueprint.city_or_region}
            aqi={blueprint.baseline_aqi}
            blueprint={blueprint}
          />
        )}
      </div>
    </section>
  );
}
