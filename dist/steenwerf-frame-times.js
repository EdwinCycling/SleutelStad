export function summarizeFrameTimes(durations) {
  const values = durations.filter(n => Number.isFinite(n) && n > 0).sort((a,b) => a-b);
  if (values.length < 20) return null;
  const percentile = p => Math.round(values[Math.ceil(values.length * p) - 1] * 10) / 10;
  return {count: values.length, median: percentile(.5), p95: percentile(.95)};
}
