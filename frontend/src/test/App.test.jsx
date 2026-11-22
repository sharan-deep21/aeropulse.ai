import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from '../App';

describe('AeroPulse AI Core Application', () => {
  it('renders application header and branding', () => {
    render(<App />);
    const titleElements = screen.getAllByText(/AeroPulse/i);
    expect(titleElements.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Autonomous Urban Air Quality/i)).toBeInTheDocument();
  });

  it('renders city and AQI input controls', () => {
    render(<App />);
    expect(screen.getByLabelText(/Target Urban Region/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Ambient AQI Index/i)).toBeInTheDocument();
  });

  it('renders preset city hotspot buttons', () => {
    render(<App />);
    expect(screen.getByText(/Delhi-NCR/i)).toBeInTheDocument();
    expect(screen.getByText(/Salt Lake City/i)).toBeInTheDocument();
    expect(screen.getByText(/Lahore/i)).toBeInTheDocument();
  });

  it('allows clicking preset cities to update city and AQI values', () => {
    render(<App />);
    const slcButton = screen.getByText(/Salt Lake City/i);
    fireEvent.click(slcButton);
    const cityInput = screen.getByLabelText(/Target Urban Region/i);
    expect(cityInput.value).toContain('Salt Lake City');
  });

  it('renders lifestyle defense context capsules', () => {
    render(<App />);
    expect(screen.getByText(/Family & Children/i)).toBeInTheDocument();
    expect(screen.getByText(/Daily Commuter/i)).toBeInTheDocument();
    expect(screen.getByText(/Senior & Fragile Care/i)).toBeInTheDocument();
    expect(screen.getByText(/Community Action/i)).toBeInTheDocument();
  });
});
