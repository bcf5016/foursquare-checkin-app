import L from 'leaflet';

/**
 * Get color by frequency for marker visualization
 * Gradient from blue (1 visit) to red (10+ visits)
 */
export function getColorByFrequency(count) {
  if (count === 1) return '#3388ff'; // Blue
  if (count === 2) return '#5599ff'; // Light blue
  if (count <= 4) return '#ffaa00';  // Orange
  if (count <= 7) return '#ff7700';  // Dark orange
  return '#ff4444';                   // Red
}

/**
 * Create a custom Leaflet DivIcon with scaled size
 */
export function createScaledMarker(venue) {
  const size = venue.markerSize || 30;
  const count = venue.checkin_count || 1;
  const color = getColorByFrequency(count);

  const html = `
    <div class="custom-marker" style="
      width: ${size}px;
      height: ${size}px;
      background-color: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      color: white;
      font-size: ${Math.max(10, size / 3)}px;
      cursor: pointer;
      transition: transform 0.2s;
    ">
      ${count}
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-marker-wrapper',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}
