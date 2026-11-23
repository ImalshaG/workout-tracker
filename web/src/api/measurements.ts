import { client, throwApiError, unwrap, type InferResponseType } from './client';

const api = client.api.measurements;

export type Measurement = InferResponseType<typeof api.$get, 200>[number];

export const measurementKeys = { all: ['measurements'] as const };

/** Every entry, oldest day first. */
export async function listMeasurements(): Promise<Measurement[]> {
  return unwrap(await api.$get());
}

/** Saves a day's measurements, replacing any already recorded for that day. */
export async function saveMeasurement(day: string, values: { weightKg: number | null; waistCm: number | null }): Promise<Measurement> {
  return unwrap(await api[':day'].$put({ param: { day }, json: values }));
}

export async function deleteMeasurement(day: string): Promise<void> {
  const res = await api[':day'].$delete({ param: { day } });
  if (!res.ok) await throwApiError(res);
}
