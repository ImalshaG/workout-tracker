import { describe, expect, it } from 'vitest';
import { formatChange, formatDay, formatValue, niceTicks, parseMetricInput, seriesOf, summarize } from './metrics';

const rows = [
  { day: '2026-10-01', weightKg: 74, waistCm: 84 },
  { day: '2026-10-08', weightKg: null, waistCm: 83.5 },
  { day: '2026-10-15', weightKg: 72.6, waistCm: null },
];

describe('seriesOf', () => {
  it('keeps the days that have that measurement, in order', () => {
    expect(seriesOf(rows, 'weightKg')).toEqual([
      { day: '2026-10-01', value: 74 },
      { day: '2026-10-15', value: 72.6 },
    ]);
    expect(seriesOf(rows, 'waistCm').map((p) => p.day)).toEqual(['2026-10-01', '2026-10-08']);
  });
});

describe('summarize', () => {
  it('is null with no points', () => expect(summarize([])).toBeNull());
  it('reports the latest value and the change since the first', () => {
    expect(summarize(seriesOf(rows, 'weightKg'))).toEqual({
      latest: { day: '2026-10-15', value: 72.6 },
      first: { day: '2026-10-01', value: 74 },
      change: -1.4,
    });
  });
});

describe('formatting', () => {
  it('shows one decimal only when needed', () => {
    expect(formatValue(72.4, 'kg')).toBe('72.4 kg');
    expect(formatValue(81, 'cm')).toBe('81 cm');
  });
  it('signs changes', () => {
    expect(formatChange(-1.4, 'kg')).toBe('−1.4 kg');
    expect(formatChange(0.5, 'cm')).toBe('+0.5 cm');
    expect(formatChange(0, 'kg')).toBe('No change');
  });
  it('formats days, adding the year only when it differs from now', () => {
    const now = new Date(2026, 10, 23);
    expect(formatDay('2026-11-05', now, 'en-GB')).toBe('5 Nov');
    expect(formatDay('2025-11-05', now, 'en-GB')).toBe('5 Nov 2025');
  });
});

describe('parseMetricInput', () => {
  it('treats blank as not measured and accepts a decimal comma', () => {
    expect(parseMetricInput('')).toBeNull();
    expect(parseMetricInput('  ')).toBeNull();
    expect(parseMetricInput('72.4')).toBe(72.4);
    expect(parseMetricInput('72,4')).toBe(72.4);
  });
  it('returns NaN for text that is not a number', () => {
    expect(parseMetricInput('abc')).toBeNaN();
  });
});

describe('niceTicks', () => {
  it('covers the range with round steps', () => {
    expect(niceTicks(72.6, 74)).toEqual([72.5, 73, 73.5, 74]);
    expect(niceTicks(60, 95)).toEqual([60, 70, 80, 90, 100]);
  });
  it('pads a flat series so the line sits mid-chart', () => {
    const ticks = niceTicks(80, 80);
    expect(ticks[0]).toBeLessThan(80);
    expect(ticks.at(-1)).toBeGreaterThan(80);
  });
});
