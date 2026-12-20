function sampleBellCurve(min: number, max: number, peak: number, spread: number) {
  // Accept values according to a Gaussian curve within the requested bounds.
  while (true) {
    const sample = min + Math.random() * (max - min)
    const distance = (sample - peak) / spread
    if (Math.random() < Math.exp(-0.5 * distance * distance)) return sample
  }
}

export function sampleOscillationFrame(low: boolean) {
  // Calibrated so that after rounding, half of each curve falls within 10 points of its peak.
  const target = low ? sampleBellCurve(0, 49, 20, 22.9901) : sampleBellCurve(50, 100, 80, 22.1643)
  return { softness: Math.round(target), durationMs: sampleBellCurve(900, 1500, 1100, 120) }
}
