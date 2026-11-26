import React from 'react';
import { RotateCcw, ArrowRight, AlertTriangle, Download } from 'lucide-react';
import GlobeOrb3D from './GlobeOrb3D';

export function Navbar({
  onResetSession,
  hasBlueprint = false,
  onTryPreset,
  onOpenCrisis,
  onDownloadBlueprint,
  onFocusPrompt,
  activeNavSection = 'configure',
  thinkingStage = null,
  city = 'Delhi-NCR, India',
  aqi = 425,
}) {
  const handleScrollToConfigure = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (onFocusPrompt) {
      setTimeout(() => onFocusPrompt(), 280);
    }
  };

  const handleScrollToBlueprint = (e) => {
    e.preventDefault();
    const doc = document.querySelector('.document-workspace');
    if (doc) {
      doc.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="navbar-wrapper">
      <nav className="pill-navbar" aria-label="Main Navigation">
        {/* Left: Brand Lockup with Synchronized Micro Particle Globe */}
        <a
          href="#main-content"
          className="nav-brand-lockup"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="AeroPulse Home"
          title="AeroPulse — Return to Top"
        >
          <div className="nav-brand-orb" aria-hidden="true">
            <GlobeOrb3D
              size={26}
              thinkingStage={thinkingStage}
              selectedCity={city}
              aqi={aqi}
              isInteractive={false}
            />
          </div>
          <span className="nav-brand-text">
            AeroPulse<span className="font-extrabold">.</span>
          </span>
        </a>

        {/* Center: Clean Segmented Menu */}
        <div className="nav-center-menu" role="menubar">
          <button
            type="button"
            role="menuitem"
            className={`nav-pill-item ${activeNavSection === 'configure' ? 'active' : ''}`}
            onClick={handleScrollToConfigure}
            title="Configure air defense context"
          >
            <span className="nav-item-dot" aria-hidden="true" />
            <span>Configure</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className="nav-pill-item"
            onClick={onTryPreset}
            title="Run sample Delhi-NCR winter smog blueprint"
          >
            <span>Presets</span>
          </button>

          {hasBlueprint && (
            <button
              type="button"
              role="menuitem"
              className={`nav-pill-item ${activeNavSection === 'blueprint' ? 'active' : ''}`}
              onClick={handleScrollToBlueprint}
              title="Jump to active defense blueprint"
            >
              <span>Blueprint</span>
            </button>
          )}
        </div>

        {/* Right: Action Controls */}
        <div className="nav-actions">
          {hasBlueprint ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="nav-action-pill"
                onClick={onOpenCrisis}
                aria-label="Simulate Crisis"
                title="What-If Crisis Simulator"
              >
                <AlertTriangle size={13} className="text-rose-400" aria-hidden="true" />
                <span className="hidden sm:inline">Crisis</span>
              </button>
              <button
                type="button"
                className="nav-action-pill"
                onClick={onDownloadBlueprint}
                aria-label="Export Blueprint"
                title="Export JSON Blueprint"
              >
                <Download size={13} aria-hidden="true" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                type="button"
                className="nav-action-pill"
                onClick={onResetSession}
                aria-label="Reset Context"
                title="Reset Context"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span className="hidden md:inline">Reset</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="nav-primary-action-btn"
              onClick={onTryPreset}
              aria-label="Run Sample Defense Blueprint"
              title="Instantly run Delhi-NCR sample blueprint"
            >
              <span>Try Preset</span>
              <ArrowRight size={13} className="nav-arrow-icon" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
