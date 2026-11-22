import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import IndoorDefenseView from '../components/IndoorDefenseView';

const mockIndoor = {
  overall_strategy: 'Establish clean sanctuary zoning in primary bedrooms.',
  room_protocols: [
    {
      room_name: 'Master Sanctuary Bedroom',
      containment_protocol: 'Apply silicone door sweeps.',
      diy_air_hack: 'Position 20-inch box fan cleaner angled upward.',
      humidity_and_toxin_control: 'Keep humidity at 45%.',
    },
  ],
  diy_cleaner_guide: 'Assemble 4 MERV-13 filters into cube with box fan on top.',
  air_purifier_runtime_schedule: 'Run continuous low speed during nighttime sleep.',
};

describe('IndoorDefenseView Component', () => {
  it('renders overall sanctuary zoning strategy', () => {
    render(<IndoorDefenseView indoorDefense={mockIndoor} />);
    expect(screen.getByText(/Sanctuary Zoning Strategy/i)).toBeInTheDocument();
    expect(screen.getByText(/Establish clean sanctuary zoning/i)).toBeInTheDocument();
  });

  it('renders room protocols tab by default', () => {
    render(<IndoorDefenseView indoorDefense={mockIndoor} />);
    expect(screen.getByText('Master Sanctuary Bedroom')).toBeInTheDocument();
    expect(screen.getByText(/Apply silicone door sweeps/i)).toBeInTheDocument();
  });

  it('switches to DIY Corsi-Rosenthal cleaner tab on click', () => {
    render(<IndoorDefenseView indoorDefense={mockIndoor} />);
    const diyTab = screen.getByText(/DIY Corsi-Rosenthal Cleaner Blueprint/i);
    fireEvent.click(diyTab);
    expect(screen.getByText(/Assemble 4 MERV-13 filters/i)).toBeInTheDocument();
  });
});
