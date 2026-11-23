import { asc, eq } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import type { Db } from '../db/index.js';
import { measurements } from '../db/schema.js';
import { apiError } from '../errors.js';
import { validate } from '../validation.js';

export const WEIGHT_KG = { min: 20, max: 500 };
export const WAIST_CM = { min: 30, max: 300 };
const DAY_MS = 24 * 60 * 60 * 1000;

const round1 = (n: number) => Math.round(n * 10) / 10;

const metric = (field: string, unit: string, { min, max }: { min: number; max: number }) =>
  z
    .number({ error: `${field} must be a number in ${unit}` })
    .min(min, `${field} must be at least ${min} ${unit}`)
    .max(max, `${field} must be ${max} ${unit} or less`)
    .transform(round1)
    .nullish()
    .transform((v) => v ?? null);

const input = z
  .object({
    weightKg: metric('Weight', 'kg', WEIGHT_KG),
    waistCm: metric('Waist', 'cm', WAIST_CM),
  })
  .refine((m) => m.weightKg !== null || m.waistCm !== null, {
    message: 'Enter a weight or a waist measurement',
    path: ['weightKg'],
  });

/** A real calendar date as "YYYY-MM-DD". */
const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Day must be a date like 2024-01-31')
  .refine((d) => {
    const date = new Date(`${d}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === d;
  }, 'Day must be a real date');
const dayParam = z.object({ day: daySchema });

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function measurementRoutes(db: Db, now: () => number) {
  return new Hono()
    .get('/', (c) => c.json(db.select().from(measurements).orderBy(asc(measurements.day)).all(), 200))
    /** Saves the measurements for a day, replacing any already recorded for it. */
    .put('/:day', validate('param', dayParam), validate('json', input), (c) => {
      const { day } = c.req.valid('param');
      const ts = now();
      // The client sends its local date; anywhere on Earth that's at most a day ahead of UTC.
      if (day > utcDay(ts + DAY_MS)) return c.json(apiError('VALIDATION_ERROR', "Day can't be in the future", 'day'), 400);
      const { weightKg, waistCm } = c.req.valid('json');
      const row = db
        .insert(measurements)
        .values({ day, weightKg, waistCm, createdAt: ts, updatedAt: ts })
        .onConflictDoUpdate({ target: measurements.day, set: { weightKg, waistCm, updatedAt: ts } })
        .returning()
        .get();
      return c.json(row, 200);
    })
    .delete('/:day', validate('param', dayParam), (c) => {
      const { changes } = db.delete(measurements).where(eq(measurements.day, c.req.valid('param').day)).run();
      if (changes === 0) return c.json(apiError('NOT_FOUND', 'No measurements for that day'), 404);
      return c.body(null, 204);
    });
}
