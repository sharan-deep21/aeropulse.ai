import { Users, Briefcase, HeartPulse, Globe2 } from 'lucide-react';

export const PRESET_CITIES = [
  { name: 'Delhi-NCR, India', aqi: 425, vertical: 'family' },
  { name: 'Lahore, Pakistan', aqi: 380, vertical: 'commuter' },
  { name: 'Salt Lake City, Utah', aqi: 165, vertical: 'family' },
  { name: 'Central Valley, CA', aqi: 190, vertical: 'senior' },
  { name: 'Beijing, China', aqi: 220, vertical: 'community' },
];

export const LIFESTYLES = [
  {
    id: 'family',
    label: 'Family & Children',
    icon: Users,
    desc: 'Sanctuary nursery, morning school runs',
  },
  {
    id: 'commuter',
    label: 'Daily Commuter',
    icon: Briefcase,
    desc: 'High-exposure transit, office sealing',
  },
  {
    id: 'senior',
    label: 'Senior & Fragile Care',
    icon: HeartPulse,
    desc: 'Asthma/COPD protection, continuous clean air',
  },
  {
    id: 'community',
    label: 'Community Action',
    icon: Globe2,
    desc: 'Neighborhood anti-idling, school buffer pods',
  },
];

export const LIFESTYLE_DEFAULTS = {
  family: {
    household: 'Family of 4 with a 4-year-old child and senior grandmother.',
    commute: 'Morning school bus and carpool.',
  },
  commuter: {
    household: 'Single urban professional living in apartment near arterial expressway.',
    commute: 'Public metro rail and 15-minute walking connections.',
  },
  senior: {
    household: 'Elderly couple with mild bronchial sensitivity and asthma.',
    commute: 'Minimal travel; grocery errands twice weekly.',
  },
  community: {
    household: 'Community residential block association with 45 families.',
    commute: 'Neighborhood carpooling and school cycling groups.',
  },
};

export function getAqiDotColor(val) {
  if (val <= 100) return 'bg-emerald-400';
  if (val <= 200) return 'bg-amber-400';
  if (val <= 300) return 'bg-orange-400';
  return 'bg-rose-400';
}

export function getAqiIconColor(val) {
  if (val <= 100) return 'text-emerald-400';
  if (val <= 200) return 'text-amber-400';
  return 'text-rose-400';
}

export function getAqiLabel(val) {
  if (val <= 100) return 'Moderate Quality';
  if (val <= 200) return 'Unhealthy for Sensitive Groups';
  if (val <= 300) return 'Very Unhealthy';
  return 'Severe / Hazardous Smog';
}
