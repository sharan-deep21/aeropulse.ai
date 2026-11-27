import { useState, useRef, useEffect } from 'react';
import { AlertCircle, X, Zap, CheckCircle, RefreshCw } from 'lucide-react';
import GlassCard from './GlassCard';
import { fetchCrisisSimulation } from '../utils/defenseApi';

const CRISIS_PRESETS = [
  'Sudden temperature inversion spike: AQI surged from 350 to 520, and the primary HEPA filter burned out.',
  'HVAC and power grid brownout during peak evening smog inversion (18:00 - 22:00).',
  'Mandatory unscheduled outdoor errand during peak hazardous morning traffic.',
  'Household member with asthma experiencing acute cough while ambient AQI crosses 400.',
];

export default function WhatIfCrisisDrawer({ isOpen, onClose, city, aqi, apiBaseUrl = '' }) {
  const [scenario, setScenario] = useState(CRISIS_PRESETS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [crisisResult, setCrisisResult] = useState(null);
  const [error, setError] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (crisisResult && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [crisisResult]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSimulate = async () => {
    if (!scenario.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchCrisisSimulation(apiBaseUrl, { city, aqi, scenario });
      setCrisisResult(data);
    } catch (err) {
      setError(err.message || 'Crisis simulation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-modal-title"
    >
      <GlassCard
        radius={24}
        blur={28}
        tint="rgba(16, 16, 20, 0.86)"
        className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.1] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/15 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-rose-400 animate-pulse" aria-hidden="true" />
              </div>
              <div>
                <h3 id="crisis-modal-title" className="text-base font-bold text-white">
                  What-If Emergency Crisis Simulator
                </h3>
                <p className="text-xs text-white/55 font-mono">
                  Real-Time Atmospheric Shock &amp; Equipment Failure Modeling
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close crisis simulator"
              className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Presets */}
          <div>
            <label
              htmlFor="crisis-scenario-textarea"
              className="block text-[11px] font-semibold text-white/65 uppercase tracking-wider mb-2.5"
            >
              Select Or Describe Crisis Scenario
            </label>
            <div
              className="space-y-2 mb-4"
              role="group"
              aria-label="Emergency Crisis Scenario Presets"
            >
              {CRISIS_PRESETS.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={scenario === p}
                  onClick={() => setScenario(p)}
                  className={`w-full text-left text-xs p-3 rounded-xl border transition-all ${
                    scenario === p
                      ? 'bg-white/[0.12] border-white/40 text-white font-medium'
                      : 'bg-white/[0.03] border-white/[0.08] text-white/65 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  &gt; {p}
                </button>
              ))}
            </div>

            <textarea
              id="crisis-scenario-textarea"
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              rows={3}
              placeholder="Describe an emergency event (e.g. power grid failure, filter breakdown, sudden commute)..."
              className="w-full px-4 py-3 bg-black/60 border border-white/12 rounded-xl text-white placeholder-white/35 text-xs focus:outline-none focus:border-white/60"
            />
          </div>

          {/* Action CTA */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSimulate}
              disabled={isLoading || !scenario.trim()}
              className="btn-platinum-primary px-6 py-2.5 rounded-full text-xs flex items-center gap-2 disabled:opacity-45"
            >
              {isLoading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{isLoading ? 'Computing Crisis Defense...' : 'Simulate Crisis Defense'}</span>
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs"
            >
              {error}
            </div>
          )}

          {/* Simulation Output */}
          {crisisResult && (
            <div ref={resultRef} className="space-y-4 pt-4 border-t border-white/[0.1] animate-slide-up">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Emergency Scenario Analysis
                </span>
                <span className="text-xs font-mono font-semibold px-3 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  Safety Score: {Math.round(crisisResult.health_safety_score * 100)}%
                </span>
              </div>

              <p className="text-xs text-white/80 leading-relaxed bg-black/50 p-3.5 rounded-xl border border-white/[0.08]">
                {crisisResult.scenario_analysis}
              </p>

              <div>
                <span className="text-[11px] font-bold text-rose-300 uppercase tracking-wider block mb-2">
                  Immediate Emergency Actions (First 15 Minutes)
                </span>
                <ul className="space-y-2 text-xs text-white/80">
                  {crisisResult.immediate_emergency_actions.map((act, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 bg-white/[0.03] p-2.5 rounded-xl border border-rose-500/20"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/[0.08]">
                  <span className="text-[10px] font-mono text-white/55 uppercase tracking-wider block mb-1">
                    Routine Pivot
                  </span>
                  <p className="text-xs text-white/80 leading-relaxed">{crisisResult.routine_pivot}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-white/[0.08]">
                  <span className="text-[10px] font-mono text-white/55 uppercase tracking-wider block mb-1">
                    Indoor Defense Pivot
                  </span>
                  <p className="text-xs text-white/80 leading-relaxed">{crisisResult.indoor_pivot}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
