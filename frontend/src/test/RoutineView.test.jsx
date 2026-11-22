import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import RoutineView from '../components/RoutineView';

const mockRoutine = {
  safe_exercise_window: '12:00 - 14:00',
  optimal_commute_window: '10:30 - 11:30',
  peak_smog_warning: 'Severe nocturnal inversion traps fine particles between 06:00 and 09:30.',
  daily_routine_timeline: [
    {
      time_window: '06:00 - 08:30',
      activity_type: 'Morning Commute',
      exposure_risk: 'SEVERE',
      actionable_guidance: 'Seal cabin with AC recirculation; don fitted N95 respirator.',
      ventilation_status: 'SEALED',
    },
    {
      time_window: '12:00 - 14:00',
      activity_type: 'Midday Errand Window',
      exposure_risk: 'MODERATE',
      actionable_guidance: 'Solar warming raises thermal boundary layer.',
      ventilation_status: 'FILTERED_OPEN',
    },
  ],
};

describe('RoutineView Component', () => {
  it('renders diurnal inversion advisory and safe windows', () => {
    render(<RoutineView routine={mockRoutine} city="Delhi" aqi={425} />);
    expect(screen.getByText(/Diurnal Temperature Inversion Advisory/i)).toBeInTheDocument();
    const timeElements = screen.getAllByText('12:00 - 14:00');
    expect(timeElements.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('10:30 - 11:30')).toBeInTheDocument();
  });

  it('renders hour-by-hour timeline entries', () => {
    render(<RoutineView routine={mockRoutine} city="Delhi" aqi={425} />);
    expect(screen.getByText('06:00 - 08:30')).toBeInTheDocument();
    expect(screen.getByText('Morning Commute')).toBeInTheDocument();
    expect(screen.getByText(/Seal cabin with AC recirculation/i)).toBeInTheDocument();
  });
});
