import { describe, expect, it } from 'vitest';
import { COUNTDOWN_MS, countdownAt } from './countdown';

describe('countdownAt', () => {
  it('counts 3, 2, 1 a second each, then shows GO!', () => {
    expect(countdownAt(0)).toEqual({ step: 0, label: '3', progress: 0 });
    expect(countdownAt(500)).toEqual({ step: 0, label: '3', progress: 0.5 });
    expect(countdownAt(1000)).toMatchObject({ step: 1, label: '2' });
    expect(countdownAt(2999)).toMatchObject({ step: 2, label: '1' });
    expect(countdownAt(3000)).toEqual({ step: 3, label: 'GO!', progress: 1 });
  });

  it('is done once GO! has been shown', () => {
    expect(countdownAt(COUNTDOWN_MS - 1)).toMatchObject({ label: 'GO!' });
    expect(countdownAt(COUNTDOWN_MS)).toBeNull();
    expect(countdownAt(COUNTDOWN_MS + 5000)).toBeNull();
  });

  it('treats negative elapsed time as the start', () => {
    expect(countdownAt(-50)).toEqual({ step: 0, label: '3', progress: 0 });
  });
});
