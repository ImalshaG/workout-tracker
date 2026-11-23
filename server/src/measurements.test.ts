import { beforeEach, describe, expect, it } from 'vitest';
import { expectError, setup, type Json } from './test/helpers.js';

let t: ReturnType<typeof setup>;
beforeEach(() => {
  t = setup(); // clock: 2023-11-14T22:13:20Z
});

const put = (day: string, body: unknown) => t.send('PUT', `/api/measurements/${day}`, body);

describe('measurements', () => {
  it('starts empty', async () => {
    expect(await t.sendOk('GET', '/api/measurements', undefined, 200)).toEqual([]);
  });

  it('creates an entry for a day and lists entries oldest first', async () => {
    const created = await t.sendOk<Json>('PUT', '/api/measurements/2023-11-10', { weightKg: 72.4, waistCm: 81 }, 200);
    expect(created).toMatchObject({ day: '2023-11-10', weightKg: 72.4, waistCm: 81, createdAt: t.ctx.clock, updatedAt: t.ctx.clock });
    await t.sendOk('PUT', '/api/measurements/2023-11-01', { weightKg: 73 }, 200);
    const list = await t.sendOk<Json[]>('GET', '/api/measurements', undefined, 200);
    expect(list.map((m) => [m.day, m.weightKg, m.waistCm])).toEqual([
      ['2023-11-01', 73, null],
      ['2023-11-10', 72.4, 81],
    ]);
  });

  it('replaces the entry when the same day is saved again', async () => {
    const first = await t.sendOk<Json>('PUT', '/api/measurements/2023-11-10', { weightKg: 72.4, waistCm: 81 }, 200);
    t.ctx.clock += 1000;
    const second = await t.sendOk<Json>('PUT', '/api/measurements/2023-11-10', { weightKg: 72, waistCm: null }, 200);
    expect(second).toMatchObject({ id: first.id, weightKg: 72, waistCm: null, createdAt: first.createdAt, updatedAt: t.ctx.clock });
    expect(await t.sendOk<Json[]>('GET', '/api/measurements', undefined, 200)).toHaveLength(1);
  });

  it('rounds to one decimal place', async () => {
    const row = await t.sendOk<Json>('PUT', '/api/measurements/2023-11-10', { weightKg: 72.46, waistCm: 80.04 }, 200);
    expect(row).toMatchObject({ weightKg: 72.5, waistCm: 80 });
  });

  it('needs at least one measurement', async () => {
    await expectError(await put('2023-11-10', {}), 400, 'VALIDATION_ERROR', 'weightKg');
    await expectError(await put('2023-11-10', { weightKg: null, waistCm: null }), 400, 'VALIDATION_ERROR', 'weightKg');
  });

  it('rejects implausible values', async () => {
    await expectError(await put('2023-11-10', { weightKg: 5 }), 400, 'VALIDATION_ERROR', 'weightKg');
    await expectError(await put('2023-11-10', { weightKg: 900 }), 400, 'VALIDATION_ERROR', 'weightKg');
    await expectError(await put('2023-11-10', { waistCm: 10 }), 400, 'VALIDATION_ERROR', 'waistCm');
    await expectError(await put('2023-11-10', { waistCm: '80' }), 400, 'VALIDATION_ERROR', 'waistCm');
  });

  it('rejects bad or future days', async () => {
    await expectError(await put('2023-13-01', { weightKg: 70 }), 400, 'VALIDATION_ERROR', 'day');
    await expectError(await put('2023-02-30', { weightKg: 70 }), 400, 'VALIDATION_ERROR', 'day');
    await expectError(await put('yesterday', { weightKg: 70 }), 400, 'VALIDATION_ERROR', 'day');
    // A day ahead is allowed (time zones east of UTC); two is not.
    expect((await put('2023-11-15', { weightKg: 70 })).status).toBe(200);
    await expectError(await put('2023-11-17', { weightKg: 70 }), 400, 'VALIDATION_ERROR', 'day');
  });

  it('deletes an entry', async () => {
    await t.sendOk('PUT', '/api/measurements/2023-11-10', { weightKg: 72 }, 200);
    expect((await t.send('DELETE', '/api/measurements/2023-11-10')).status).toBe(204);
    expect(await t.sendOk('GET', '/api/measurements', undefined, 200)).toEqual([]);
    await expectError(await t.send('DELETE', '/api/measurements/2023-11-10'), 404, 'NOT_FOUND');
  });
});
