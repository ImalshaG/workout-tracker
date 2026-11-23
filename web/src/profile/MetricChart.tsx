import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { parseDayKey } from '../progress/dates';
import { focusRing } from '../components/ui';
import { formatDay, formatValue, niceTicks, type Point } from './metrics';

const HEIGHT = 190;
const M = { top: 12, right: 14, bottom: 26, left: 44 };

/**
 * One measurement over time: 2px line on a light wash, an end dot, and a crosshair + tooltip
 * on hover or keyboard focus (←/→ step through entries). The history table is the text view.
 */
export function MetricChart({ title, unit, points }: { title: string; unit: string; points: Point[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const now = new Date();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (points.length === 0) {
    return <p className="grid h-[190px] place-items-center text-sm text-muted">No {title.toLowerCase()} entries yet.</p>;
  }

  const times = points.map((p) => parseDayKey(p.day)!.getTime());
  const ticks = niceTicks(Math.min(...points.map((p) => p.value)), Math.max(...points.map((p) => p.value)));
  const yLo = ticks[0]!;
  const yHi = ticks.at(-1)!;
  const plotW = Math.max(0, width - M.left - M.right);
  const plotH = HEIGHT - M.top - M.bottom;
  const t0 = times[0]!;
  const tSpan = times.at(-1)! - t0;
  const x = (i: number) => M.left + (tSpan === 0 ? plotW / 2 : ((times[i]! - t0) / tSpan) * plotW);
  const y = (v: number) => M.top + (1 - (v - yLo) / (yHi - yLo)) * plotH;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1).toFixed(1)},${M.top + plotH}L${x(0).toFixed(1)},${M.top + plotH}Z`;
  const last = points.length - 1;

  function nearest(clientX: number, svg: SVGSVGElement) {
    const px = clientX - svg.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    return best;
  }
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => setActive(nearest(e.clientX, e.currentTarget));
  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (e.key in moves) {
      e.preventDefault();
      setActive((a) => Math.min(last, Math.max(0, (a ?? last) + moves[e.key]!)));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setActive(e.key === 'Home' ? 0 : last);
    }
  }

  const a = active === null ? null : points[active];
  const summary = `${title} over time: ${points.length} ${points.length === 1 ? 'entry' : 'entries'} from ${formatDay(points[0]!.day, now)} to ${formatDay(points[last]!.day, now)}, latest ${formatValue(points[last]!.value, unit)}. Use the left and right arrow keys to read each entry.`;

  return (
    <div ref={wrapRef} className="relative" data-testid={`chart-${unit}`}>
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          tabIndex={0}
          role="img"
          aria-label={summary}
          className={`block touch-pan-y rounded-lg ${focusRing}`}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive((v) => v ?? last)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {/* Recessive grid and y labels */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + plotW} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                {formatValue(t, '').trim()}
              </text>
            </g>
          ))}
          {/* First and last dates only */}
          <text x={x(0)} y={HEIGHT - 6} textAnchor={points.length === 1 ? 'middle' : 'start'} className="fill-muted text-[11px]">
            {formatDay(points[0]!.day, now)}
          </text>
          {points.length > 1 && (
            <text x={x(last)} y={HEIGHT - 6} textAnchor="end" className="fill-muted text-[11px]">
              {formatDay(points[last]!.day, now)}
            </text>
          )}

          <path d={area} fill="var(--color-chart)" opacity={0.1} />
          {points.length > 1 && (
            <path d={line} fill="none" stroke="var(--color-chart)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          )}
          <circle cx={x(last)} cy={y(points[last]!.value)} r={4} fill="var(--color-chart)" stroke="var(--color-surface)" strokeWidth={2} />

          {a && active !== null && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={M.top} y2={M.top + plotH} stroke="var(--color-muted)" strokeWidth={1} />
              <circle cx={x(active)} cy={y(a.value)} r={5} fill="var(--color-chart)" stroke="var(--color-surface)" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}
      {a && active !== null && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs whitespace-nowrap shadow-card"
          style={{ left: Math.min(Math.max(x(active), 60), width - 60) }}
        >
          <span className="text-muted">{formatDay(a.day, now)}</span>{' '}
          <span className="inline-block size-2 rounded-full bg-chart align-middle" aria-hidden="true" />{' '}
          <span className="font-semibold text-ink tabular-nums">{formatValue(a.value, unit)}</span>
        </div>
      )}
    </div>
  );
}
