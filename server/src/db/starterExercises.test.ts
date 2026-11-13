import { describe, expect, it } from 'vitest';
import { DURATION_MAX_SECONDS, NAME_MAX } from '../validation.js';
import { DESCRIPTION_MAX } from '../routes/exercises.js';
import { openDb } from './index.js';
import { exercises } from './schema.js';
import { seedStarterExercises, STARTER_EXERCISES } from './starterExercises.js';

describe('starter exercises', () => {
  it('pass the same rules the API enforces', () => {
    const names = new Set<string>();
    for (const e of STARTER_EXERCISES) {
      expect(e.name.trim()).toBe(e.name);
      expect(e.name.length).toBeGreaterThan(0);
      expect(e.name.length).toBeLessThanOrEqual(NAME_MAX);
      expect(e.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(Number.isInteger(e.durationSeconds)).toBe(true);
      expect(e.durationSeconds).toBeGreaterThanOrEqual(1);
      expect(e.durationSeconds).toBeLessThanOrEqual(DURATION_MAX_SECONDS);
      names.add(e.name.toLowerCase());
    }
    expect(names.size).toBe(STARTER_EXERCISES.length); // names are unique case-insensitively
  });

  it('seeds an empty database', () => {
    const db = openDb(':memory:');
    expect(seedStarterExercises(db, 1_700_000_000_000)).toEqual({ added: STARTER_EXERCISES.length, skipped: 0 });
    const rows = db.select().from(exercises).all();
    expect(rows).toHaveLength(STARTER_EXERCISES.length);
    const plank = rows.find((r) => r.name === 'Plank');
    expect(plank?.durationSeconds).toBe(45);
    expect(plank?.createdAt).toBe(1_700_000_000_000);
  });

  it('skips exercises that already exist (any case) and keeps them unchanged', () => {
    const db = openDb(':memory:');
    db.insert(exercises).values({ name: 'jumping jacks', description: 'mine', durationSeconds: 60, createdAt: 1, updatedAt: 1 }).run();
    expect(seedStarterExercises(db)).toEqual({ added: STARTER_EXERCISES.length - 1, skipped: 1 });
    expect(seedStarterExercises(db)).toEqual({ added: 0, skipped: STARTER_EXERCISES.length });
    const mine = db.select().from(exercises).all().find((r) => r.name.toLowerCase() === 'jumping jacks');
    expect(mine).toMatchObject({ name: 'jumping jacks', description: 'mine', durationSeconds: 60 });
  });
});
