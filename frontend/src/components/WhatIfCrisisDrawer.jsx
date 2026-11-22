import React, { useState } from 'react';
import { AlertCircle, X, Zap, ShieldAlert, ArrowRight, CheckCircle, RefreshCw } from 'lucide-react';

const CRISIS_PRESETS = [
  'Sudden temperature inversion spike: AQI surged from 350 to 520, and the primary HEPA filter burned out.',
  'HVAC and power grid brownout during peak evening smog inversion (18:00 - 22:00).',
  'Mandatory unscheduled outdoor errand during peak hazardous morning traffic.',
  'Household member with asthma experiencing acute cough while ambient AQI crosses 400.',
];

export default function WhatIfCrisisDrawer({ isOpen, onClose, city, aqi, apiBaseUrl }) {
  const [scenario, setScenario] = useState(CRISIS_PRESETS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [crisisResult, setCrisisResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSimulate = async () => {
    if (!scenario.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/advisor/crisis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city_or_region: city || 'Urban Metro Area',
          baseline_aqi: parseInt(aqi, 10) || 300,
          crisis_scenario: scenario.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Crisis evaluation failed with status ${response.status}`);
      }

      const data = await response.json();
      setCrisisResult(data);
    } catch (err) {
      setError(err.message || 'Crisis simulation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="frosted-capsule rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 border border-rose-500/30 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <AlertCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                What-If Emergency Crisis Simulator
              </h3>
              <p className="text-xs text-rose-400 font-mono">
                Real-Time Atmospheric Shock & Equipment Failure Modeling
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Scenario Presets */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Select Or Describe Crisis Scenario
          </label>
          <div className="space-y-2 mb-4">
            {CRISIS_PRESETS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setScenario(p)}
                className={`w-full text-left text-xs p-3 rounded-xl border transition-all ${
                  scenario === p
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                    : 'bg-slate-900/60 border-white/5 text-slate-300 hover:bg-slate-900'
                }`}
              >
                &gt; {p}
              </button>
            ))}
          </div>

          <textarea
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            rows={3}
            placeholder="Describe an emergency event (e.g. power grid failure, filter breakdown, sudden commute)..."
            className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-rose-400"
          />
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSimulate}
            disabled={isLoading || !scenario.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-bold text-xs shadow-lg shadow-rose-500/25 hover:shadow-rose-500/40 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            <span>{isLoading ? 'Computing Crisis Defense...' : 'Simulate Crisis Defense'}</span>
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Simulation Output */}
        {crisisResult && (
          <div className="space-y-4 pt-4 border-t border-white/10 animate-slide-up">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Emergency Scenario Analysis
              </span>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Safety Score: {Math.round(crisisResult.health_safety_score * 100)}%
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">
              {crisisResult.scenario_analysis}
            </p>

            {/* Immediate Emergency Actions */}
            <div>
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block mb-2">
                Immediate Emergency Actions (First 15 Minutes)
              </span>
              <ul className="space-y-2 text-xs text-slate-300">
                {crisisResult.immediate_emergency_actions.map((act, i) => (
                  <li key={i} className="flex items-start gap-2 bg-rose-500/5 p-2 rounded-lg border border-rose-500/15">
                    <CheckCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Routine & Indoor Pivots */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-sky-500/20">
                <span className="text-[11px] font-mono text-sky-400 uppercase tracking-wide block mb-1">
                  Routine Pivot
                </span>
                <p className="text-xs text-slate-300">{crisisResult.routine_pivot}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-teal-500/20">
                <span className="text-[11px] font-mono text-teal-400 uppercase tracking-wide block mb-1">
                  Indoor Defense Pivot
                </span>
                <p className="text-xs text-slate-300">{crisisResult.indoor_pivot}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
