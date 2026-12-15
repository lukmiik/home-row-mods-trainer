export interface MetricsInput {
  correctChars: number;
  totalKeystrokes: number;
  misfires: number;
  elapsedMs: number;
}

export interface ComputedMetrics {
  wpm: number;
  cpm: number;
  accuracy: number;
  misfireRate: number;
}

export function calculateCpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60_000;
  return Math.round(correctChars / minutes);
}

export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60_000;
  return Math.round(correctChars / 5 / minutes);
}

export function calculateAccuracy(correctChars: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  const clamped = Math.max(0, Math.min(correctChars, totalKeystrokes));
  return Math.round((clamped / totalKeystrokes) * 1000) / 10;
}

export function calculateMisfireRate(misfires: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0 || misfires <= 0) return 0;
  const clamped = Math.min(misfires, totalKeystrokes);
  return Math.round((clamped / totalKeystrokes) * 1000) / 10;
}

export function computeMetrics(input: MetricsInput): ComputedMetrics {
  return {
    wpm: calculateWpm(input.correctChars, input.elapsedMs),
    cpm: calculateCpm(input.correctChars, input.elapsedMs),
    accuracy: calculateAccuracy(input.correctChars, input.totalKeystrokes),
    misfireRate: calculateMisfireRate(input.misfires, input.totalKeystrokes),
  };
}
