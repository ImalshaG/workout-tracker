import { useId, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Ruler, Save, Trash2 } from 'lucide-react';
import { errorFor } from '../api/client';
import { deleteMeasurement, listMeasurements, measurementKeys, saveMeasurement, type Measurement } from '../api/measurements';
import { useToast } from '../components/Toast';
import { Button, Card, EmptyState, FieldError, IconButton, inputClass, LoadError, PageHeader, StatCard, StatusLine } from '../components/ui';
import { dayKey } from '../progress/dates';
import { usePageTitle } from '../usePageTitle';
import { MetricChart } from './MetricChart';
import { formatChange, formatDay, formatValue, METRICS, parseMetricInput, seriesOf, summarize, type MetricKey } from './metrics';

const KEYS: MetricKey[] = ['weightKg', 'waistCm'];

export function ProfilePage() {
  usePageTitle('Profile');
  const query = useQuery({ queryKey: measurementKeys.all, queryFn: listMeasurements });
  const [day, setDay] = useState(() => dayKey(new Date()));
  const formRef = useRef<HTMLDivElement>(null);
  const now = new Date();

  if (query.isPending) return <StatusLine>Loading your measurements…</StatusLine>;
  if (query.isError) return <LoadError what="your measurements" onRetry={() => query.refetch()} retrying={query.isFetching} />;

  const rows = query.data;
  const entry = rows.find((r) => r.day === day);

  function edit(d: string) {
    setDay(d);
    formRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    // Focus after the keyed form remounts with this day's values.
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input[name=weightKg]')?.focus());
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Log your weight and waist to see how they change over time." />

      <dl className="mb-6 grid gap-3 sm:grid-cols-2">
        {KEYS.map((key) => {
          const { label, unit } = METRICS[key];
          const s = summarize(seriesOf(rows, key));
          return (
            <StatCard
              key={key}
              testId={`stat-${key}`}
              label={label}
              value={s ? formatValue(s.latest.value, unit) : '—'}
              note={
                !s
                  ? 'No entries yet'
                  : s.first.day === s.latest.day
                    ? `Logged ${formatDay(s.latest.day, now)}`
                    : `${formatChange(s.change, unit)} since ${formatDay(s.first.day, now)}`
              }
            />
          );
        })}
      </dl>

      <div ref={formRef}>
        <MeasurementForm key={`${day}:${entry?.updatedAt ?? 'new'}`} day={day} onDayChange={setDay} entry={entry} />
      </div>

      {rows.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Ruler} title="No measurements yet">
            Log your first entry above. Measuring at the same time of day (for example, first thing in the morning) gives the
            clearest trend.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {KEYS.map((key) => (
              <Card as="section" key={key} aria-label={`${METRICS[key].label} chart`}>
                <h2 className="mb-3 font-bold">
                  {METRICS[key].label} <span className="font-normal text-muted">({METRICS[key].unit})</span>
                </h2>
                <MetricChart title={METRICS[key].label} unit={METRICS[key].unit} points={seriesOf(rows, key)} />
              </Card>
            ))}
          </div>
          <History rows={rows} onEdit={edit} now={now} />
        </>
      )}
    </>
  );
}

function MeasurementForm({ day, onDayChange, entry }: { day: string; onDayChange: (day: string) => void; entry: Measurement | undefined }) {
  const id = useId();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [values, setValues] = useState<Record<MetricKey, string>>({
    weightKg: entry?.weightKg?.toString() ?? '',
    waistCm: entry?.waistCm?.toString() ?? '',
  });
  const [localError, setLocalError] = useState<{ field: MetricKey; message: string } | null>(null);
  const today = dayKey(new Date());

  const save = useMutation({
    mutationFn: (v: { weightKg: number | null; waistCm: number | null }) => saveMeasurement(day, v),
    onSuccess: (row) => {
      queryClient.setQueryData<Measurement[]>(measurementKeys.all, (old = []) =>
        [...old.filter((r) => r.day !== row.day), row].sort((a, b) => a.day.localeCompare(b.day)),
      );
      toast(`Saved measurements for ${formatDay(row.day, new Date())}`);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: measurementKeys.all }),
  });
  const serverError = errorFor(save.error, ['weightKg', 'waistCm', 'day'] as const);
  const errorOf = (f: MetricKey | 'day') =>
    localError?.field === f ? localError.message : serverError?.field === f ? serverError.message : undefined;

  function submit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    save.reset();
    const parsed = { weightKg: parseMetricInput(values.weightKg), waistCm: parseMetricInput(values.waistCm) };
    for (const key of KEYS) {
      if (Number.isNaN(parsed[key])) {
        setLocalError({ field: key, message: `${METRICS[key].label} must be a number` });
        return;
      }
    }
    if (parsed.weightKg === null && parsed.waistCm === null) {
      setLocalError({ field: 'weightKg', message: 'Enter a weight or a waist measurement' });
      return;
    }
    save.mutate(parsed);
  }

  return (
    <Card as="section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="font-bold">
        {entry ? `Update ${formatDay(day, new Date())}` : 'Log measurements'}
      </h2>
      <form onSubmit={submit} noValidate className="mt-3 grid items-start gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <div>
          <label htmlFor={`${id}-day`} className="mb-1 block text-sm font-medium">
            Date
          </label>
          <input
            id={`${id}-day`}
            type="date"
            value={day}
            max={today}
            required
            onChange={(e) => e.target.value && onDayChange(e.target.value)}
            className={inputClass}
            aria-describedby={errorOf('day') ? `${id}-day-error` : undefined}
          />
          <FieldError id={`${id}-day-error`} message={errorOf('day')} />
        </div>
        {KEYS.map((key) => (
          <div key={key}>
            <label htmlFor={`${id}-${key}`} className="mb-1 block text-sm font-medium">
              {METRICS[key].label} <span className="font-normal text-muted">({METRICS[key].unit})</span>
            </label>
            <input
              id={`${id}-${key}`}
              name={key}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={key === 'weightKg' ? 'e.g. 72.5' : 'e.g. 80'}
              value={values[key]}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
              className={inputClass + ' tabular-nums'}
              aria-invalid={errorOf(key) ? true : undefined}
              aria-describedby={errorOf(key) ? `${id}-${key}-error` : undefined}
            />
            <FieldError id={`${id}-${key}-error`} message={errorOf(key)} />
          </div>
        ))}
        <Button type="submit" variant="primary" icon={Save} disabled={save.isPending} className="sm:mt-6">
          {save.isPending ? 'Saving…' : entry ? 'Update' : 'Save'}
        </Button>
      </form>
      {serverError && !serverError.field && <FieldError id={`${id}-error`} message={serverError.message} />}
      <p className="mt-2 text-xs text-muted">Leave a box blank if you didn’t measure it. One entry per day; saving again replaces it.</p>
    </Card>
  );
}

function History({ rows, onEdit, now }: { rows: Measurement[]; onEdit: (day: string) => void; now: Date }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const remove = useMutation({
    mutationFn: (day: string) => deleteMeasurement(day),
    onSuccess: (_d, day) => {
      queryClient.setQueryData<Measurement[]>(measurementKeys.all, (old = []) => old.filter((r) => r.day !== day));
      toast(`Deleted the entry for ${formatDay(day, new Date())}`);
    },
    onError: (err) => toast(`Couldn't delete: ${errorFor(err)?.message ?? 'unknown error'}`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: measurementKeys.all }),
  });

  return (
    <Card as="section" aria-labelledby="history-title" className="mt-6" padding="sm">
      <h2 id="history-title" className="px-2 pt-1 pb-2 font-bold">
        History
      </h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs tracking-wider text-muted uppercase">
            <th scope="col" className="px-2 py-2 font-semibold">Date</th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">Weight</th>
            <th scope="col" className="px-2 py-2 text-right font-semibold">Waist</th>
            <th scope="col" className="w-24 px-2 py-2"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {[...rows].reverse().map((r) => {
            const label = formatDay(r.day, now);
            return (
              <tr key={r.day} className="border-b border-line last:border-0" data-testid="history-row">
                <th scope="row" className="px-2 py-1.5 text-left font-medium">{label}</th>
                <td className="px-2 py-1.5 text-right tabular-nums">{r.weightKg === null ? '—' : formatValue(r.weightKg, 'kg')}</td>
                <td className="px-2 py-1.5 text-right tabular-nums">{r.waistCm === null ? '—' : formatValue(r.waistCm, 'cm')}</td>
                <td className="px-2 py-1">
                  <div className="flex justify-end gap-1">
                    <IconButton icon={Pencil} label={`Edit the entry for ${label}`} onClick={() => onEdit(r.day)} />
                    <IconButton
                      icon={Trash2}
                      variant="ghostDanger"
                      label={`Delete the entry for ${label}`}
                      disabled={remove.isPending && remove.variables === r.day}
                      onClick={() => remove.mutate(r.day)}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
