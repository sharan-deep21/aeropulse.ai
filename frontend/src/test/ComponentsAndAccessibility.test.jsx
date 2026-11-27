import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Navbar from '../components/Navbar';
import ThinkingProgressPanel from '../components/ThinkingProgressPanel';
import GlassCard from '../components/GlassCard';
import SmogInputBar from '../components/SmogInputBar';
import IndoorDefenseView from '../components/IndoorDefenseView';
import WhatIfCrisisDrawer from '../components/WhatIfCrisisDrawer';
import RoutineView from '../components/RoutineView';

describe('Navbar Component', () => {
  it('renders pre-blueprint preset CTA and triggers callbacks', () => {
    const onTryPreset = vi.fn();
    render(<Navbar hasBlueprint={false} onTryPreset={onTryPreset} />);
    fireEvent.click(screen.getByRole('button', { name: /Run Sample Defense Blueprint/i }));
    expect(onTryPreset).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menuitem', { name: /Blueprint/i })).not.toBeInTheDocument();
  });

  it('renders blueprint controls and invokes action handlers', () => {
    const onOpenCrisis = vi.fn();
    const onDownloadBlueprint = vi.fn();
    const onResetSession = vi.fn();

    render(
      <Navbar
        hasBlueprint={true}
        onOpenCrisis={onOpenCrisis}
        onDownloadBlueprint={onDownloadBlueprint}
        onResetSession={onResetSession}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Simulate Crisis/i }));
    fireEvent.click(screen.getByRole('button', { name: /Export Blueprint/i }));
    fireEvent.click(screen.getByRole('button', { name: /Reset Context/i }));

    expect(onOpenCrisis).toHaveBeenCalledTimes(1);
    expect(onDownloadBlueprint).toHaveBeenCalledTimes(1);
    expect(onResetSession).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menuitem', { name: /Blueprint/i })).toBeInTheDocument();
  });
});

describe('ThinkingProgressPanel Component', () => {
  it('announces active orchestration stage and accessible progressbar attributes', () => {
    render(<ThinkingProgressPanel currentStage="quantifying" progress={80} city="Lahore" />);
    expect(screen.getByRole('status')).toHaveTextContent(/Orchestrating Lahore/i);
    expect(screen.getByText(/Direct Health Impact Quantification/i)).toBeInTheDocument();
    const bar = screen.getByRole('progressbar', { name: /Defense blueprint generation progress/i });
    expect(bar).toHaveAttribute('aria-valuenow', '80');
  });
});

describe('GlassCard Component', () => {
  it('renders foreground content and tracks pointer hover cleanly', () => {
    const { container } = render(
      <GlassCard radius={20}>
        <span>Sanctuary Card</span>
      </GlassCard>
    );
    expect(screen.getByText('Sanctuary Card')).toBeInTheDocument();
    fireEvent.pointerMove(container.firstChild, { clientX: 80, clientY: 60 });
    fireEvent.pointerLeave(container.firstChild);
    expect(screen.getByText('Sanctuary Card')).toBeInTheDocument();
  });
});

describe('WCAG 2.1 AA Interactive Controls & ARIA Landmarks', () => {
  it('exposes radiogroup, pressed hotspot state, and slider aria values in SmogInputBar', () => {
    const setLifestyle = vi.fn();
    render(
      <SmogInputBar
        city="Delhi-NCR, India"
        setCity={vi.fn()}
        aqi={425}
        setAqi={vi.fn()}
        lifestyle="family"
        setLifestyle={setLifestyle}
        household="Family household"
        setHousehold={vi.fn()}
        commute="Metro"
        setCommute={vi.fn()}
        onGenerate={vi.fn()}
        isLoading={false}
        setIsTyping={vi.fn()}
      />
    );

    expect(screen.getByRole('radiogroup', { name: /Select Lifestyle Defense Context/i })).toBeInTheDocument();
    const familyRadio = screen.getByRole('radio', { name: /Family & Children/i });
    const commuterRadio = screen.getByRole('radio', { name: /Daily Commuter/i });
    expect(familyRadio).toHaveAttribute('aria-checked', 'true');
    expect(commuterRadio).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(commuterRadio);
    expect(setLifestyle).toHaveBeenCalledWith('commuter');

    const hotspotGroup = screen.getByRole('group', { name: /High-Smog Hotspot Presets/i });
    expect(hotspotGroup).toBeInTheDocument();
    const delhiBtn = screen.getByRole('button', { name: /Delhi-NCR/i });
    expect(delhiBtn).toHaveAttribute('aria-pressed', 'true');

    const slider = screen.getByLabelText(/Ambient AQI Index/i);
    expect(slider).toHaveAttribute('aria-valuenow', '425');
    expect(slider).toHaveAttribute('aria-valuetext', '425 AQI (Severe / Hazardous Smog)');
  });

  it('exposes proper ARIA tablist semantics in IndoorDefenseView', () => {
    render(
      <IndoorDefenseView
        indoorDefense={{
          overall_strategy: 'Positive pressure bedroom.',
          room_protocols: [
            {
              room_name: 'Bedroom',
              containment_protocol: 'Door sweep',
              diy_air_hack: 'Box fan MERV-13',
              humidity_and_toxin_control: '45% RH',
            },
          ],
          diy_cleaner_guide: 'Cube guide',
          air_purifier_runtime_schedule: 'Continuous overnight',
        }}
      />
    );

    const roomsTab = screen.getByRole('tab', { name: /Room-by-Room Protocols/i });
    const diyTab = screen.getByRole('tab', { name: /DIY Corsi-Rosenthal Cleaner Blueprint/i });
    expect(roomsTab).toHaveAttribute('aria-selected', 'true');
    expect(diyTab).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();

    fireEvent.click(diyTab);
    expect(diyTab).toHaveAttribute('aria-selected', 'true');
  });

  it('closes WhatIfCrisisDrawer on Escape key and links textarea label', () => {
    const onClose = vi.fn();
    render(
      <WhatIfCrisisDrawer isOpen={true} onClose={onClose} city="Delhi" aqi={425} />
    );

    expect(screen.getByLabelText(/Select Or Describe Crisis Scenario/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('announces clipboard copy confirmation via aria-live in RoutineView', () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn() },
    });
    render(
      <RoutineView
        city="Delhi"
        aqi={425}
        routine={{
          safe_exercise_window: '12:00 - 14:00',
          optimal_commute_window: '10:30 - 11:30',
          peak_smog_warning: 'Overnight inversion alert.',
          daily_routine_timeline: [
            {
              time_window: '08:00 - 09:00',
              activity_type: 'Commute',
              exposure_risk: 'SEVERE',
              actionable_guidance: 'Wear N95',
              ventilation_status: 'SEALED',
            },
          ],
        }}
      />
    );

    const copyBtn = screen.getByRole('button', { name: /Copy daily defense schedule/i });
    fireEvent.click(copyBtn);
    expect(screen.getByText(/Defense schedule copied to clipboard\./i)).toBeInTheDocument();
  });
});
