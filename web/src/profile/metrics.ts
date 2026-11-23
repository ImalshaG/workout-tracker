import { parseDayKey } from '../progress/dates';

export type MetricKey = 'weightKg' | 'waistCm';

export const METRICS: Record<MetricKey, { label: string; unit: string; min: number; max: number }> = {
  // Same bounds as the API.
  weightKg: { label: 'Weight', unit: 'kg', min: 20, max: 500 },
  waistCm: { label: 'Waist', unit: 'cm', min: 30, max: 300 },
};

export interface Point {
  day: string;
  value: number;
}

type Row = { day: string } & Record<MetricKey, number | null>;

/** The days (already in order) that have this measurement. */
export function seriesOf(rows: readonly Row[], key: MetricKey): Point[] {
  return rows.flatMap((r) => (r[key] === null ? [] : [{ day: r.day, value: r[key] }]));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function summarize(points: readonly Point[]): { latest: Point; first: Point; change: number } | null {
  const first = points[0];
  const latest = points.at(-1);
  if (!first || !latest) return null;
  return { latest, first, change: round1(latest.value - first.value) };
}

export const formatValue = (n: number, unit: string) => `${round1(n).toFixed(1).replace(/\.0$/, '')} ${unit}`;

export function formatChange(n: number, unit: string): string {
  if (n === 0) return 'No change';
  return `${n > 0 ? '+' : '−'}${formatValue(Math.abs(n), unit)}`;
}

/** "5 Nov", or "5 Nov 2025" when not in `now`'s year. */
export function formatDay(day: string, now: Date, locale?: string): string {
  const d = parseDayKey(day);
  if (!d) return day;
  return d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  });
}

/** A form field's text as a number: blank → null (not measured), "72,4" → 72.4, junk → NaN. */
export function parseMetricInput(text: string): number | null {
  const t = text.trim().replace(',', '.');
  return t === '' ? null : Number(t);
}

/** Round y-axis ticks (steps of 1, 2, 2.5 or 5 × 10ⁿ) that cover [min, max]. */
export function niceTicks(min: number, max: number): number[] {
  if (max - min < 1e-9) {
    min -= 1;
    max += 1;
  }
  const raw = (max - min) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw - 1e-12)!;
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let i = 0; lo + i * step <= hi + step / 1e6; i++) ticks.push(Number((lo + i * step).toFixed(6)));
  return ticks;
}
