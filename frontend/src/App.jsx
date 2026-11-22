import React, { useState, useEffect } from 'react';
import {
  Wind,
  Shield,
  Activity,
  Leaf,
  Clock,
  Zap,
  Sparkles,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

import GlobeOrb3D from './components/GlobeOrb3D';
import InteractiveGradientBackground from './components/InteractiveGradientBackground';
import SmogInputBar from './components/SmogInputBar';
import ThinkingProgressPanel from './components/ThinkingProgressPanel';
import RoutineView from './components/RoutineView';
import IndoorDefenseView from './components/IndoorDefenseView';
import EmissionAlternativesView from './components/EmissionAlternativesView';
import ImpactMetricsView from './components/ImpactMetricsView';
import WhatIfCrisisDrawer from './components/WhatIfCrisisDrawer';
import './App.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const TABS = [
  { id: 'routine', label: 'Routine Schedule', icon: Clock, desc: 'Diurnal Inversion' },
  { id: 'indoor', label: 'Indoor Defense', icon: Shield, desc: 'Room Hacks & DIY' },
  { id: 'emissions', label: 'Emission Alternatives', icon: Leaf, desc: 'Low-Carbon Routine' },
  { id: 'impact', label: 'Direct Impact', icon: Activity, desc: '-84% PM2.5 Intake' },
];

export default function App() {
  const [city, setCity] = useState('Delhi-NCR, India');
  const [aqi, setAqi] = useState(425);
  const [lifestyle, setLifestyle] = useState('family');
  const [household, setHousehold] = useState('Two adults, a 2-year-old toddler, and a grandmother with asthma.');
  const [commute, setCommute] = useState('School bus and morning carpool.');
  const [isTyping, setIsTyping] = useState(false);

  const [blueprint, setBlueprint] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingStage, setThinkingStage] = useState(null);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('routine');
  const [isCrisisOpen, setIsCrisisOpen] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setProgress(10);
    setThinkingStage('scanning');

    // Multi-stage thinking simulation timers for visual feedback
    const stage1 = setTimeout(() => {
      setThinkingStage('modeling');
      setProgress(32);
    }, 700);

    const stage2 = setTimeout(() => {
      setThinkingStage('purifying');
      setProgress(58);
    }, 1500);

    const stage3 = setTimeout(() => {
      setThinkingStage('quantifying');
      setProgress(78);
    }, 2300);

    const stage4 = setTimeout(() => {
      setThinkingStage('synthesizing');
      setProgress(92);
    }, 3100);

    try {
      const response = await fetch(`${API_BASE}/api/defense`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city_or_region: city.trim(),
          baseline_aqi: parseInt(aqi, 10),
          lifestyle_vertical: lifestyle,
          household_profile: household.trim() || 'Urban household',
          daily_commute_mode: commute.trim() || 'Standard transit',
          home_type: 'Multi-room residence with natural ventilation',
          vulnerabilities: ['Respiratory sensitivity', 'Fine particulate risk'],
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      setProgress(100);
      setBlueprint(data);
      setActiveTab('routine');
    } catch (err) {
      setError(err.message || 'Blueprint orchestration failed. Using fallback system.');
    } finally {
      clearTimeout(stage1);
      clearTimeout(stage2);
      clearTimeout(stage3);
      clearTimeout(stage4);
      setTimeout(() => {
        setIsLoading(false);
        setThinkingStage(null);
      }, 500);
    }
  };

  const getSeverity = () => {
    if (aqi <= 100) return 'moderate';
    if (aqi <= 200) return 'unhealthy';
    if (aqi <= 300) return 'very_unhealthy';
    return 'hazardous';
  };

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col justify-between selection:bg-sky-500/30 selection:text-sky-200">
      <InteractiveGradientBackground severity={getSeverity()} />

      {/* Top Header Bar */}
      <header className="frosted-capsule sticky top-0 z-40 border-b border-white/10 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 p-[1px] shadow-sm shadow-sky-500/30">
              <div className="w-full h-full bg-[#090a0f] rounded-[11px] flex items-center justify-center">
                <Wind className="w-4 h-4 text-sky-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base tracking-tight text-white">
                  AeroPulse <span className="text-sky-400 font-mono text-xs font-bold">AI</span>
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 font-bold uppercase">
                  GenAI Smog Defense
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {blueprint && (
              <button
                type="button"
                onClick={() => setIsCrisisOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 transition-all text-xs font-bold shadow-sm"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">What-If Crisis Simulator</span>
                <span className="sm:hidden">Crisis</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setBlueprint(null);
                setProgress(0);
              }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-xl border border-white/5 hover:bg-white/5 transition-colors font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset Context</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8">
        {/* State 1 & 2: Hero & Reasoning State */}
        {!blueprint && (
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            {/* Visual Hero Globe */}
            <div className="flex flex-col items-center justify-center text-center pt-4">
              <div className="relative mb-6">
                <GlobeOrb3D
                  size={isLoading ? 340 : 280}
                  isTyping={isTyping}
                  lifestyle={lifestyle}
                  thinkingStage={thinkingStage}
                  isHero={true}
                />
              </div>

              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-3 max-w-2xl">
                Autonomous Urban Air Quality &amp; <span className="bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">Smog Defense</span>
              </h2>
              <p className="text-sm md:text-base text-slate-400 max-w-xl font-normal leading-relaxed">
                Protecting families and communities across severe winter inversions with dynamic low-emission routines, indoor DIY air hacks, and real-time crisis defense.
              </p>
            </div>

            {/* Thinking Progress Bar during Generation */}
            {isLoading && (
              <ThinkingProgressPanel currentStage={thinkingStage} progress={progress} />
            )}

            {/* Smog Input Configuration Bar */}
            {!isLoading && (
              <SmogInputBar
                city={city}
                setCity={setCity}
                aqi={aqi}
                setAqi={setAqi}
                lifestyle={lifestyle}
                setLifestyle={setLifestyle}
                household={household}
                setHousehold={setHousehold}
                commute={commute}
                setCommute={setCommute}
                onGenerate={handleGenerate}
                isLoading={isLoading}
                setIsTyping={setIsTyping}
              />
            )}

            {/* Error Banner */}
            {error && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center max-w-lg mx-auto">
                {error}
              </div>
            )}
          </div>
        )}

        {/* State 3: Workspace Reveal (iOS-Style Unlock) */}
        {blueprint && (
          <div className="space-y-8 workspace-enter">
            {/* Blueprint Header Capsule */}
            <div className="frosted-capsule rounded-3xl p-6 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="shrink-0 hidden sm:block">
                  <GlobeOrb3D size={84} lifestyle={lifestyle} isHero={false} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono uppercase tracking-wider text-sky-400 font-bold">
                      Active Defense Blueprint
                    </span>
                    <span className="text-xs font-mono text-slate-500">•</span>
                    <span className="text-xs text-slate-400 capitalize">{lifestyle} Vertical</span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-white">
                    {blueprint.city_or_region}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    {blueprint.executive_summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    Baseline Severity
                  </span>
                  <span className="text-lg font-mono font-extrabold text-rose-400">
                    {blueprint.baseline_aqi} AQI
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCrisisOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-bold shadow-lg shadow-rose-500/20 hover:scale-105 transition-all flex items-center gap-1.5"
                >
                  <Zap className="w-4 h-4" />
                  <span>Simulate Crisis</span>
                </button>
              </div>
            </div>

            {/* Gradient Navigation Tabs */}
            <nav className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/10">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl border text-xs font-bold transition-all whitespace-nowrap ${
                      isActive
                        ? 'nav-capsule-active scale-[1.02]'
                        : 'bg-slate-900/60 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/15'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                    <span className="text-[10px] font-mono opacity-60 hidden md:inline">({tab.desc})</span>
                  </button>
                );
              })}
            </nav>

            {/* Tab Panels */}
            <div className="pt-2">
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
                <EmissionAlternativesView
                  emissionAlternatives={blueprint.emission_alternatives}
                />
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
          </div>
        )}
      </main>

      {/* Emergency Crisis Simulator Drawer Modal */}
      <WhatIfCrisisDrawer
        isOpen={isCrisisOpen}
        onClose={() => setIsCrisisOpen(false)}
        city={city}
        aqi={aqi}
        apiBaseUrl={API_BASE}
      />

      {/* Sleek Monochrome Footer */}
      <footer className="frosted-capsule border-t border-white/10 py-5 px-6 mt-12 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>AeroPulse AI v1.0.0 — GenAI Urban Smog Defense Orchestrator</span>
          </div>
          <div className="text-slate-400">
            Powered by Google Gemini 3.1 Flash-Lite &amp; Real-Time Fluid Dynamics
          </div>
        </div>
      </footer>
    </div>
  );
}
