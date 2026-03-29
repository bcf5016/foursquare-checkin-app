/**
 * Calculate marker size based on check-in frequency
 * Uses logarithmic scaling to avoid extremely large markers
 *
 * @param {number} checkinCount - Number of check-ins for venue
 * @param {number} minSize - Minimum marker size in pixels (default: 20)
 * @param {number} maxSize - Maximum marker size in pixels (default: 60)
 * @param {number} maxCheckins - Maximum check-ins across all venues
 * @returns {number} Marker size in pixels
 */
function calculateMarkerSize(checkinCount, minSize = 20, maxSize = 60, maxCheckins) {
  if (checkinCount <= 1) return minSize;
  if (!maxCheckins || maxCheckins <= 1) return minSize;

  // Logarithmic scaling for better visual distribution
  const logCheckins = Math.log(checkinCount);
  const logMax = Math.log(maxCheckins);

  // Normalize to 0-1 range
  const normalized = logCheckins / logMax;

  // Scale to min-max range
  const size = minSize + (normalized * (maxSize - minSize));

  return Math.round(size);
}

/**
 * Get color by frequency for marker visualization
 * Gradient from blue (1 visit) to red (10+ visits)
 *
 * @param {number} count - Number of check-ins
 * @returns {string} Hex color code
 */
function getColorByFrequency(count) {
  if (count === 1) return '#3388ff'; // Blue
  if (count === 2) return '#5599ff'; // Light blue
  if (count <= 4) return '#ffaa00';  // Orange
  if (count <= 7) return '#ff7700';  // Dark orange
  return '#ff4444';                   // Red
}

module.exports = {
  calculateMarkerSize,
  getColorByFrequency,
};
