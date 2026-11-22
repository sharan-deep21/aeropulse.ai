import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import WhatIfCrisisDrawer from '../components/WhatIfCrisisDrawer';

describe('WhatIfCrisisDrawer Component', () => {
  it('does not render when isOpen is false', () => {
    const { container } = render(
      <WhatIfCrisisDrawer
        isOpen={false}
        onClose={vi.fn()}
        city="Delhi"
        aqi={425}
        apiBaseUrl="http://localhost:8000"
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders modal and presets when isOpen is true', () => {
    render(
      <WhatIfCrisisDrawer
        isOpen={true}
        onClose={vi.fn()}
        city="Delhi"
        aqi={425}
        apiBaseUrl="http://localhost:8000"
      />
    );
    expect(screen.getByText(/What-If Emergency Crisis Simulator/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulate Crisis Defense/i)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const handleClose = vi.fn();
    render(
      <WhatIfCrisisDrawer
        isOpen={true}
        onClose={handleClose}
        city="Delhi"
        aqi={425}
        apiBaseUrl="http://localhost:8000"
      />
    );
    const closeButtons = screen.getAllByRole('button');
    fireEvent.click(closeButtons[0]);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
