export const CITY_NODES = [
  { key: 'delhi', match: 'delhi', lat: 28.61, lng: 77.21, label: 'Delhi-NCR' },
  { key: 'lahore', match: 'lahore', lat: 31.52, lng: 74.35, label: 'Lahore' },
  { key: 'salt lake', match: 'salt lake', lat: 40.76, lng: -111.89, label: 'Salt Lake City' },
  { key: 'central valley', match: 'central valley', lat: 35.37, lng: -119.02, label: 'Central Valley' },
  { key: 'beijing', match: 'beijing', lat: 39.9, lng: 116.4, label: 'Beijing' },
  { key: 'london', match: 'london', lat: 51.51, lng: -0.13, label: 'London' },
  { key: 'tokyo', match: 'tokyo', lat: 35.68, lng: 139.69, label: 'Tokyo' },
  { key: 'sao paulo', match: 'sao paulo', lat: -23.55, lng: -46.63, label: 'Sao Paulo' },
];

export const TELEMETRY_CONNECTIONS = [
  { from: [28.61, 77.21], to: [31.52, 74.35] },
  { from: [28.61, 77.21], to: [39.9, 116.4] },
  { from: [39.9, 116.4], to: [35.68, 139.69] },
  { from: [40.76, -111.89], to: [35.37, -119.02] },
  { from: [51.51, -0.13], to: [28.61, 77.21] },
  { from: [40.76, -111.89], to: [51.51, -0.13] },
  { from: [-23.55, -46.63], to: [40.76, -111.89] },
  { from: [35.68, 139.69], to: [35.37, -119.02] },
];

export function latLngToXYZ(lat, lng, radius) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

export function rotateY(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x * cos + z * sin, y, -x * sin + z * cos];
}

export function rotateX(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x, y * cos - z * sin, y * sin + z * cos];
}

export function project(x, y, z, cx, cy, fov) {
  const scale = fov / Math.max(100, fov + z);
  return [x * scale + cx, y * scale + cy, scale];
}

export function buildGlobeGeometry(isCompact) {
  const numDots = isCompact ? 220 : 1600;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const dots = [];

  for (let i = 0; i < numDots; i += 1) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / numDots);
    dots.push([
      Math.cos(theta) * Math.sin(phi),
      Math.cos(phi),
      Math.sin(theta) * Math.sin(phi),
      phi,
      theta % (Math.PI * 2),
      (i % 7) / 7,
    ]);
  }

  const orbitCount = isCompact ? 24 : 112;
  const orbitDots = [];
  for (let i = 0; i < orbitCount; i += 1) {
    orbitDots.push((i / orbitCount) * Math.PI * 2);
  }

  return { dots, orbitDots };
}
