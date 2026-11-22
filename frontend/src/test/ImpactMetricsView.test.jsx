import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ImpactMetricsView from '../components/ImpactMetricsView';

const mockImpact = {
  estimated_pm25_inhalation_reduction_percent: 84.5,
  daily_carbon_saved_kg: 4.6,
  clean_air_hours_gained: 16,
  respiratory_risk_reduction_level: 'Critical Mitigation',
  impact_summary: 'Targeted bedroom air containment directly protects bronchial airways.',
};

describe('ImpactMetricsView Component', () => {
  it('renders all four quantitative impact metrics', () => {
    render(
      <ImpactMetricsView
        impactMetrics={mockImpact}
        city="Delhi"
        aqi={425}
        blueprint={{}}
      />
    );
    expect(screen.getByText('-84.5%')).toBeInTheDocument();
    expect(screen.getByText('4.6')).toBeInTheDocument();
    expect(screen.getByText('+16')).toBeInTheDocument();
    expect(screen.getByText('Critical Mitigation')).toBeInTheDocument();
  });

  it('renders impact summary text and export button', () => {
    render(
      <ImpactMetricsView
        impactMetrics={mockImpact}
        city="Delhi"
        aqi={425}
        blueprint={{}}
      />
    );
    expect(screen.getByText(/Targeted bedroom air containment/i)).toBeInTheDocument();
    expect(screen.getByText(/Export JSON Blueprint/i)).toBeInTheDocument();
  });
});
