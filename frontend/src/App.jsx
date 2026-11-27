import { ShieldCheck, Sparkles, Wind } from 'lucide-react';

import InteractiveGradientBackground from './components/InteractiveGradientBackground';
import OrbFlowBackground from './components/OrbFlowBackground';
import GlobeOrb3D from './components/GlobeOrb3D';
import Navbar from './components/Navbar';
import SmogInputBar from './components/SmogInputBar';
import ThinkingProgressPanel from './components/ThinkingProgressPanel';
import BlueprintWorkspace from './components/BlueprintWorkspace';
import WhatIfCrisisDrawer from './components/WhatIfCrisisDrawer';
import { API_BASE } from './utils/defenseApi';
import { useDefenseBlueprint } from './utils/useDefenseBlueprint';
import './App.css';

function buildBackgroundProps(blueprint, isLoading, isTyping) {
  const hasBlueprint = Boolean(blueprint);
  const floatSpeed = isLoading ? 2.1 : isTyping ? 1.55 : 1.05;
  const orbRotationSpeed = isLoading ? 0.34 : isTyping ? 0.22 : 0.14;
  return {
    orbColor: '#ffffff',
    flowColor: '#d4d4d8',
    orbRadiusPx: hasBlueprint ? 110 : 155,
    numLatitudeLines: hasBlueprint ? 0 : 12,
    numFlowLines: hasBlueprint ? 26 : 52,
    particlesPerLine: 4,
    attractRadius: 150,
    floatSpeed,
    orbRotationSpeed,
    showCenterField: !hasBlueprint,
  };
}

export default function App() {
  const {
    city,
    setCity,
    aqi,
    setAqi,
    lifestyle,
    setLifestyle,
    household,
    setHousehold,
    commute,
    setCommute,
    isTyping,
    isShifting,
    blueprint,
    isLoading,
    thinkingStage,
    progress,
    activeTab,
    setActiveTab,
    isCrisisOpen,
    setIsCrisisOpen,
    activeNavSection,
    error,
    inputBarRef,
    resultsRef,
    handleTypingChange,
    triggerContextShift,
    handleGenerate,
    handleTryPreset,
    handleDownloadBlueprint,
    handleResetSession,
  } = useDefenseBlueprint();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Layer 1: Obsidian Monochrome Velvet Canvas + Film Grain */}
      <InteractiveGradientBackground />

      {/* Layer 2: Flowing Atmospheric Particle Field & Click Shockwaves */}
      <OrbFlowBackground {...buildBackgroundProps(blueprint, isLoading, isTyping)} />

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
                    <h1 className="editorial-title">
                      AeroPulse<span>.</span>
                    </h1>

                    <p className="editorial-tagline">
                      Autonomous Urban Air Quality &amp; Smog Defense Orchestrator. Empowering families and communities across severe winter inversions.
                    </p>

                    {/* Aerospace Defense Capability Pills */}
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
                <div
                  role="alert"
                  aria-live="assertive"
                  className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs text-center max-w-lg mx-auto"
                >
                  {error}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Workspace Reveal (iOS-Style Unlock Transition) */}
        <BlueprintWorkspace
          blueprint={blueprint}
          resultsRef={resultsRef}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenCrisis={() => setIsCrisisOpen(true)}
        />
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
