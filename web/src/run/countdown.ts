/** The "3, 2, 1, GO!" lead-in before a run starts. */

const LABELS = ['3', '2', '1', 'GO!'] as const;
const STEP_MS = 1000;
/** How long "GO!" stays up before the workout timer takes over. */
const GO_MS = 700;
const GO_STEP = LABELS.length - 1;

export const COUNTDOWN_MS = GO_STEP * STEP_MS + GO_MS;

export interface CountdownStep {
  step: number;
  label: (typeof LABELS)[number];
  /** 0–1 through the current number (GO! is always 1). */
  progress: number;
}

/** What to show `elapsedMs` into the countdown, or null once it's over. */
export function countdownAt(elapsedMs: number): CountdownStep | null {
  const t = Math.max(0, elapsedMs);
  if (t >= COUNTDOWN_MS) return null;
  const step = Math.min(Math.floor(t / STEP_MS), GO_STEP);
  return { step, label: LABELS[step]!, progress: step === GO_STEP ? 1 : (t % STEP_MS) / STEP_MS };
}
