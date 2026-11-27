export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const PRESET_BLUEPRINT_INPUT = {
  city_or_region: 'Delhi-NCR, India',
  baseline_aqi: 425,
  lifestyle_vertical: 'family',
  household_profile: 'Two adults, a 2-year-old toddler, and a grandmother with asthma.',
  daily_commute_mode: 'School bus and morning carpool.',
  home_type: 'Multi-room residence with natural ventilation',
  vulnerabilities: ['Respiratory sensitivity', 'Fine particulate risk'],
};

export function buildDefensePayload({ city, aqi, lifestyle, household, commute }) {
  return {
    city_or_region: city.trim(),
    baseline_aqi: Number.parseInt(aqi, 10),
    lifestyle_vertical: lifestyle,
    household_profile: household.trim() || 'Urban household',
    daily_commute_mode: commute.trim() || 'Standard transit',
    home_type: 'Multi-room residence with natural ventilation',
    vulnerabilities: ['Respiratory sensitivity', 'Fine particulate risk'],
  };
}

export async function fetchDefenseBlueprint(payload) {
  const [response] = await Promise.all([
    fetch(`${API_BASE}/api/defense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
    new Promise((resolve) => setTimeout(resolve, 2600)),
  ]);

  if (!response.ok) {
    throw new Error(`Server returned HTTP ${response.status}`);
  }
  return response.json();
}

export async function fetchCrisisSimulation(apiBaseUrl, { city, aqi, scenario }) {
  const base = (apiBaseUrl || '').replace(/\/$/, '');
  const response = await fetch(`${base}/api/advisor/crisis`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      city_or_region: city || 'Urban Metro Area',
      baseline_aqi: Number.parseInt(aqi, 10) || 300,
      crisis_scenario: scenario.trim(),
    }),
  });

  if (!response.ok) {
    throw new Error(`Crisis evaluation failed with status ${response.status}`);
  }
  return response.json();
}

export function downloadBlueprintJson(blueprint) {
  if (!blueprint) return;
  const dataStr =
    'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(blueprint, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute(
    'download',
    `AeroPulse-Defense-${blueprint.city_or_region.replace(/\s+/g, '_')}.json`
  );
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function getAqiDotColor(val) {
  if (val <= 100) return 'bg-emerald-400';
  if (val <= 200) return 'bg-amber-400';
  return 'bg-rose-400';
}
