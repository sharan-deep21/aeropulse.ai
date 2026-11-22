import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import EmissionAlternativesView from '../components/EmissionAlternativesView';

const mockAlternatives = {
  personal_transport_alternatives: [
    {
      category: 'Transport',
      conventional_practice: 'Solo driving in diesel vehicle',
      sustainable_alternative: 'Electric transit or carpooling',
      carbon_and_particulate_savings: '-3.8 kg CO2e / 85% soot cut',
      community_action: 'Block level carpooling network',
    },
  ],
  energy_conservation_actions: [
    'Shift high-wattage water heaters to off-peak afternoon hours',
  ],
  neighborhood_collective_impact: 'Organize anti-idling school drop-off zones.',
};

describe('EmissionAlternativesView Component', () => {
  it('renders low-emission transition header and items', () => {
    render(<EmissionAlternativesView emissionAlternatives={mockAlternatives} />);
    expect(screen.getByText(/Low-Emission Transition System/i)).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('Solo driving in diesel vehicle')).toBeInTheDocument();
    expect(screen.getByText('Electric transit or carpooling')).toBeInTheDocument();
  });

  it('renders energy conservation and community impact', () => {
    render(<EmissionAlternativesView emissionAlternatives={mockAlternatives} />);
    expect(screen.getByText(/Shift high-wattage water heaters/i)).toBeInTheDocument();
    expect(screen.getByText(/Organize anti-idling school drop-off zones/i)).toBeInTheDocument();
  });
});
