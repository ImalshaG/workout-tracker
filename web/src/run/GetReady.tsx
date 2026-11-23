import { useEffect, useRef, useState } from 'react';
import { SkipForward } from 'lucide-react';
import type { Workout } from '../api/workouts';
import { Button, Card } from '../components/ui';
import { formatShortDuration } from '../time';
import { countdownAt } from './countdown';
import { ProgressRing } from './ProgressRing';
import { useBeeper } from './useBeeper';

const TICK_MS = 50;

/** "3, 2, 1, GO!" with a beep on each step, then `onDone`. Space, Enter or "Skip" starts straight away. */
export function GetReady({ workout, muted, onDone }: { workout: Workout; muted: boolean; onDone: () => void }) {
  const [start] = useState(() => performance.now());
  const [now, setNow] = useState(start);
  const beep = useBeeper(muted);
  const finished = useRef(false);
  const lastStep = useRef(-1);

  const current = countdownAt(now - start);
  const first = workout.exercises[0];

  const finish = useRef(onDone);
  finish.current = onDone;

  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  // One beep per step: low for the numbers, high for GO! (the run itself then starts without another cue).
  useEffect(() => {
    if (!current || lastStep.current === current.step) return;
    lastStep.current = current.step;
    beep(current.label === 'GO!' ? 880 : 440, current.label === 'GO!' ? 350 : 150);
  }, [current, beep]);

  useEffect(() => {
    if (current || finished.current) return;
    finished.current = true;
    finish.current();
  }, [current]);

  function skip() {
    if (finished.current) return;
    finished.current = true;
    if (lastStep.current < 3) beep(880, 350); // GO! wasn't heard yet
    finish.current();
  }
  const skipRef = useRef(skip);
  skipRef.current = skip;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      if ((e.target as HTMLElement | null)?.closest('button, a, input, textarea, select')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        skipRef.current();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const shown = current ?? { label: 'GO!' as const, progress: 1, step: 3 };
  const isGo = shown.label === 'GO!';

  return (
    <>
      <header className="mb-6">
        <p className="text-xs font-semibold tracking-wider text-muted uppercase">Get ready</p>
        <h1 className="text-3xl font-bold tracking-tight break-words">{workout.name}</h1>
      </header>
      <Card as="section" aria-label="Get ready" className="text-center sm:p-8" data-testid="get-ready">
        <ProgressRing progress={shown.progress} kind="work" label="Countdown to start">
          <p
            key={shown.label}
            className={
              'font-display leading-none font-bold tabular-nums motion-safe:animate-[countdown-pop_300ms_ease-out] ' +
              (isGo ? 'text-7xl text-brand-ink sm:text-8xl' : 'text-8xl sm:text-9xl')
            }
            data-testid="get-ready-count"
          >
            {shown.label}
          </p>
        </ProgressRing>
        {/* Read each step out, since the visual count is the whole point of this screen. */}
        <p className="sr-only" aria-live="assertive">
          {shown.label === 'GO!' ? 'Go!' : shown.label}
        </p>
        {first && (
          <p className="mt-6 text-muted">
            First up: <span className="font-semibold text-ink">{first.name}</span>{' '}
            <span className="tabular-nums">({formatShortDuration(first.durationSeconds)})</span>
          </p>
        )}
        <div className="mt-6 flex justify-center">
          <Button icon={SkipForward} onClick={skip} title="Space or Enter also skips">
            Skip countdown
          </Button>
        </div>
      </Card>
    </>
  );
}

