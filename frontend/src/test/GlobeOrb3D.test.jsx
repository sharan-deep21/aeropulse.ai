import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import GlobeOrb3D from '../components/GlobeOrb3D';

describe('GlobeOrb3D Component', () => {
  it('renders accessible canvas orb in default idle state', () => {
    render(<GlobeOrb3D size={240} selectedCity="Delhi-NCR, India" aqi={425} />);
    const orb = screen.getByRole('img', {
      name: /Interactive 3D Atmospheric Particle Globe/i,
    });
    expect(orb).toBeInTheDocument();
  });

  it('announces active thinking state in aria label', () => {
    render(
      <GlobeOrb3D
        size={280}
        thinkingStage="purifying"
        selectedCity="Salt Lake City"
        aqi={165}
      />
    );
    const orb = screen.getByRole('img', {
      name: /Interactive 3D Atmospheric Particle Globe in purifying mode/i,
    });
    expect(orb).toBeInTheDocument();
  });
});
