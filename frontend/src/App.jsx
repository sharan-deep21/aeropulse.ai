import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Activity,
  Leaf,
  Clock,
  Zap,
  ShieldCheck,
  Sparkles,
  Wind,
} from 'lucide-react';

import InteractiveGradientBackground from './components/InteractiveGradientBackground';
import OrbFlowBackground from './components/OrbFlowBackground';
import GlobeOrb3D from './components/GlobeOrb3D';
import Navbar from './components/Navbar';
import GlassCard from './components/GlassCard';
import SmogInputBar from './components/SmogInputBar';
import ThinkingProgressPanel from './components/ThinkingProgressPanel';
import RoutineView from './components/RoutineView';
import IndoorDefenseView from './components/IndoorDefenseView';
import EmissionAlternativesView from './components/EmissionAlternativesView';
import ImpactMetricsView from './components/ImpactMetricsView';
import WhatIfCrisisDrawer from './components/WhatIfCrisisDrawer';
import './App.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const TABS = [
  { id: 'routine', label: 'Routine Schedule', icon: Clock },
  { id: 'indoor', label: 'Indoor Defense', icon: Shield },
  { id: 'emissions', label: 'Emission Alternatives', icon: Leaf },
  { id: 'impact', label: 'Direct Impact', icon: Activity },
];

export default function App() {
  const [city, setCity] = useState('Delhi-NCR, India');
  const [aqi, setAqi] = useState(425);
  const [lifestyle, setLifestyle] = useState('family');
  const [household, setHousehold] = useState(
    'Two adults, a 2-year-old toddler, and a grandmother with asthma.'
  );
  const [commute, setCommute] = useState('School bus and morning carpool.');

  const [isTyping, setIsTyping] = useState(false);
  const [isShifting, setIsShifting] = useState(false);
  const [blueprint, setBlueprint] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [thinkingStage, setThinkingStage] = useState(null);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('routine');
  const [isCrisisOpen, setIsCrisisOpen] = useState(false);
  const [activeNavSection, setActiveNavSection] = useState('configure');
  const [error, setError] = useState(null);

  const inputBarRef = useRef(null);
  const resultsRef = useRef(null);
  const typingTimerRef = useRef(null);
  const shiftTimerRef = useRef(null);

  // Enforce obsidian dark canvas tokens
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
  }, []);

  // Global keyboard shortcuts (Ctrl+K / Cmd+K focuses city bar, Escape closes crisis modal)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputBarRef.current?.focusCity();
      }
      if (e.key === 'Escape') {
        setIsCrisisOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll spy for Navbar section highlight
  useEffect(() => {
    const onScroll = () => {
      if (!blueprint || !resultsRef.current) {
        setActiveNavSection('configure');
        return;
      }
      const rect = resultsRef.current.getBoundingClientRect();
      setActiveNavSection(rect.top <= 180 ? 'blueprint' : 'configure');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [blueprint]);

  const handleTypingChange = (typingActive) => {
    if (typingActive) {
      setIsTyping(true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setIsTyping(false), 1000);
    } else {
      setIsTyping(false);
    }
  };

  const triggerContextShift = () => {
    setIsShifting(true);
    if (shiftTimerRef.current) clearTimeout(shiftTimerRef.current);
    shiftTimerRef.current = setTimeout(() => setIsShifting(false), 1100);
  };

  const handleGenerate = async (overridePayload = null) => {
    const payload = overridePayload || {
      city_or_region: city.trim(),
      baseline_aqi: parseInt(aqi, 10),
      lifestyle_vertical: lifestyle,
      household_profile: household.trim() || 'Urban household',
      daily_commute_mode: commute.trim() || 'Standard transit',
      home_type: 'Multi-room residence with natural ventilation',
      vulnerabilities: ['Respiratory sensitivity', 'Fine particulate risk'],
    };

    setIsLoading(true);
    setIsTyping(false);
    setError(null);
    setProgress(12);
    setThinkingStage('scanning');

    const s1 = setTimeout(() => {
      setThinkingStage('modeling');
      setProgress(34);
    }, 650);
    const s2 = setTimeout(() => {
      setThinkingStage('purifying');
      setProgress(58);
    }, 1350);
    const s3 = setTimeout(() => {
      setThinkingStage('quantifying');
      setProgress(80);
    }, 2100);
    const s4 = setTimeout(() => {
      setThinkingStage('synthesizing');
      setProgress(93);
    }, 2800);

    try {
      const [response] = await Promise.all([
        fetch(`${API_BASE}/api/defense`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
        new Promise((resolve) => setTimeout(resolve, 2600)),
      ]);

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      setProgress(100);
      setBlueprint(data);
      setActiveTab('routine');

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 220);
    } catch (err) {
      setError(err.message || 'Blueprint orchestration failed. Please verify backend connectivity.');
    } finally {
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(s4);
      setIsLoading(false);
      setThinkingStage(null);
    }
  };

  const handleTryPreset = () => {
    setCity('Delhi-NCR, India');
    setAqi(425);
    setLifestyle('family');
    setHousehold('Two adults, a 2-year-old toddler, and a grandmother with asthma.');
    setCommute('School bus and morning carpool.');
    triggerContextShift();
    handleGenerate({
      city_or_region: 'Delhi-NCR, India',
      baseline_aqi: 425,
      lifestyle_vertical: 'family',
      household_profile: 'Two adults, a 2-year-old toddler, and a grandmother with asthma.',
      daily_commute_mode: 'School bus and morning carpool.',
      home_type: 'Multi-room residence with natural ventilation',
      vulnerabilities: ['Respiratory sensitivity', 'Fine particulate risk'],
    });
  };

  const handleDownloadBlueprint = () => {
    if (!blueprint) return;
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blueprint, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `AeroPulse-Defense-${blueprint.city_or_region.replace(/\s+/g, '_')}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetSession = () => {
    setBlueprint(null);
    setProgress(0);
    setError(null);
    setActiveNavSection('configure');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getAqiDotColor = (val) => {
    if (val <= 100) return 'bg-emerald-400';
    if (val <= 200) return 'bg-amber-400';
    return 'bg-rose-400';
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Layer 1: Obsidian Monochrome Velvet Canvas + Film Grain */}
      <InteractiveGradientBackground />

      {/* Layer 2: Flowing Atmospheric Particle Field & Click Shockwaves */}
      <OrbFlowBackground
        orbColor="#ffffff"
        flowColor="#d4d4d8"
        orbRadiusPx={blueprint ? 110 : 155}
        numLatitudeLines={blueprint ? 0 : 12}
        numFlowLines={blueprint ? 26 : 48}
        particlesPerLine={4}
        floatSpeed={isLoading ? 2.1 : isTyping ? 1.55 : 1.0}
        orbRotationSpeed={isLoading ? 0.34 : isTyping ? 0.22 : 0.14}
        showCenterField={!blueprint}
      />

      {/* Floating Frosted Pill Navbar */}
      <Navbar
        onResetSession={handleResetSession}
        hasBlueprint={!!blueprint}
        onTryPreset={handleTryPreset}
        onOpenCrisis={() => setIsCrisisOpen(true)}
        onDownloadBlueprint={handleDownloadBlueprint}
        onFocusPrompt={() => inputBarRef.current?.focusCity()}
        activeNavSection={activeNavSection}
        thinkingStage={thinkingStage}
        city={city}
        aqi={aqi}
      />

      {/* Main Content */}
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 pb-12">
        {/* Hero & Configuration / Reasoning */}
        {!blueprint && (
          <section className={`hero-experience ${isLoading ? 'is-thinking' : ''}`}>
            <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in">
              {/* Visual Hero Centerpiece */}
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-3">
                  <GlobeOrb3D
                    size={isLoading ? 310 : 260}
                    isTyping={isTyping}
                    isShifting={isShifting}
                    thinkingStage={thinkingStage}
                    selectedCity={city}
                    aqi={aqi}
                    isInteractive={!isLoading}
                    isHero={true}
                    onOrbClick={() => inputBarRef.current?.focusCity()}
                  />
                </div>

                {!isLoading && (
                  <>
                    <div className="eyebrow-container" aria-hidden="true">
                      <span className="eyebrow-line" />
                      <span className="eyebrow-text">
                        01 — AUTONOMOUS URBAN AIR DEFENSE
                      </span>
                    </div>

                    <h1 className="editorial-title">
                      AeroPulse<span>.</span>
                    </h1>

                    <p className="editorial-tagline">
                      Autonomous Urban Air Quality &amp; Smog Defense Orchestrator. Empowering families and communities across severe winter inversions.
                    </p>

                    {/* Lease Clarity Glass Trust Pills */}
                    <div className="trust-pills-row">
                      <span className="trust-pill">
                        <Wind className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                        <span>Diurnal Inversion Modeling</span>
                      </span>
                      <span className="trust-pill">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Corsi-Rosenthal Engineering</span>
                      </span>
                      <span className="trust-pill">
                        <Sparkles className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                        <span>Quantified Health Impact</span>
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Reasoning Bar */}
              {isLoading && (
                <ThinkingProgressPanel
                  currentStage={thinkingStage}
                  progress={progress}
                  city={city}
                />
              )}

              {/* Monochrome Frosted Input Deck */}
              {!isLoading && (
                <SmogInputBar
                  ref={inputBarRef}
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
                  onGenerate={() => handleGenerate()}
                  isLoading={isLoading}
                  setIsTyping={handleTypingChange}
                  onShiftContext={triggerContextShift}
                />
              )}

              {/* Error Banner */}
              {error && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs text-center max-w-lg mx-auto">
                  {error}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Workspace Reveal (iOS-Style Unlock Transition) */}
        {blueprint && (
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
                    onClick={() => setIsCrisisOpen(true)}
                    className="btn-platinum-primary px-4 py-2.5 rounded-full text-xs flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Simulate Crisis</span>
                  </button>
                </div>
              </div>
            </GlassCard>

            {/* Floating Pill Tab Bar (Lease Clarity Architecture) */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <nav className="analysis-tabs" role="tablist" aria-label="Defense Blueprint Sections">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`analysis-tab-btn ${isActive ? 'active' : ''}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Active Tab Panel */}
            <div role="tabpanel" tabIndex={0} className="outline-none">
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
          </section>
        )}
      </main>

      {/* What-If Crisis Modal */}
      <WhatIfCrisisDrawer
        isOpen={isCrisisOpen}
        onClose={() => setIsCrisisOpen(false)}
        city={city}
        aqi={aqi}
        apiBaseUrl={API_BASE}
      />

      {/* Minimalist Obsidian Footer */}
      <footer className="border-t border-white/[0.08] bg-black/50 backdrop-blur-xl py-5 px-6 mt-8 text-xs text-white/45 font-mono">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>AeroPulse AI v1.0.0 — GenAI Urban Smog Defense Orchestrator</span>
          </div>
          <div className="text-white/50">
            Powered by Google Gemini 3.1 Flash-Lite &amp; Diurnal Boundary-Layer Modeling
          </div>
        </div>
      </footer>
    </div>
  );
}
