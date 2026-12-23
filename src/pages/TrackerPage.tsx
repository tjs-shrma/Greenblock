/*
 * Water & Electricity Tracker (route: /app/tracker)
 * Drop this file into src/pages/TrackerPage.tsx (replace the old placeholder).
 *
 * Everything shown here is read from the store, which derives totals, points and
 * ranks from raw records. So after any correction, every number on this page
 * (and on the other pages) updates by itself.
 */

import { useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Droplets, Pencil, X, Zap } from 'lucide-react';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import {
  POINT_RULE_EXPLANATIONS,
  buildUsageChartData,
  calculateTargetComparison,
  getLatestUsageSummary,
  validateUsageValues,
} from '@/lib/rules';
import type { ScopeTargets, UsageEntry, UsagePeriod, UsageScope } from '@/data/types';

type Metric = 'water' | 'electricity';

const COLORS = {
  forest: '#0B3D2E',
  lime: '#B6FF3B',
  offWhite: '#F6FBF4',
  aqua: '#06B6D4',
  green: '#1F8A5B',
  red: '#EF4444',
};

const CARD = 'rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm';
const INPUT =
  'w-full rounded-xl border border-[#0B3D2E]/20 bg-white px-3 py-2 text-sm text-[#0B3D2E] outline-none focus:border-[#0B3D2E] focus:ring-2 focus:ring-[#B6FF3B]';

/** Slider limits for the saving-goal sliders. */
const SLIDER_RANGE: Record<
  UsageScope,
  Record<UsagePeriod, Record<Metric, { min: number; max: number; step: number }>>
> = {
  household: {
    daily: {
      water: { min: 50, max: 800, step: 10 },
      electricity: { min: 2, max: 40, step: 0.5 },
    },
    monthly: {
      water: { min: 1500, max: 24000, step: 100 },
      electricity: { min: 60, max: 1200, step: 5 },
    },
  },
  building: {
    daily: {
      water: { min: 1000, max: 20000, step: 100 },
      electricity: { min: 50, max: 800, step: 5 },
    },
    monthly: {
      water: { min: 30000, max: 600000, step: 1000 },
      electricity: { min: 1500, max: 24000, step: 100 },
    },
  },
};

function goalKey(period: UsagePeriod, metric: Metric): keyof ScopeTargets {
  if (period === 'daily') return metric === 'water' ? 'dailyWaterLiters' : 'dailyElectricityKwh';
  return metric === 'water' ? 'monthlyWaterLiters' : 'monthlyElectricityKwh';
}

function unit(metric: Metric) {
  return metric === 'water' ? 'L' : 'kWh';
}

function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

/* ---------- Small pieces ---------- */

function SegmentedToggle<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-[#0B3D2E]/10 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            value === o.value ? 'bg-[#0B3D2E] text-[#B6FF3B]' : 'text-[#0B3D2E] hover:bg-white/60'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A filling tank (water) or glowing meter (electricity). The dashed line marks the goal. */
function UsageGauge({
  metric,
  actual,
  goal,
  periodLabel,
}: {
  metric: Metric;
  actual: number;
  goal: number;
  periodLabel: string;
}) {
  const cmp = calculateTargetComparison(actual, goal);
  const fill = Math.min(100, goal > 0 ? (actual / goal) * 70 : 0);
  const over = !cmp.isUnderOrEqual;
  const baseColor = metric === 'water' ? COLORS.aqua : COLORS.lime;
  const Icon = metric === 'water' ? Droplets : Zap;

  return (
    <div className={`${CARD} flex items-center gap-5`}>
      <div
        className="relative h-32 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#0B3D2E]/30 bg-[#F6FBF4]"
        role="img"
        aria-label={`${metric} usage is ${cmp.label}`}
      >
        <div
          className="absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
          style={{
            height: `${fill}%`,
            background: over ? COLORS.red : baseColor,
            boxShadow: metric === 'electricity' && !over ? `0 0 18px ${COLORS.lime}` : undefined,
          }}
        />
        <div
          className="absolute inset-x-0 border-t-2 border-dashed border-[#0B3D2E]"
          style={{ bottom: '70%' }}
        />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm font-medium text-[#0B3D2E]/70">
          <Icon size={16} />
          {metric === 'water' ? 'Water' : 'Electricity'} · {periodLabel}
        </div>
        <div className="mt-1 text-3xl font-bold text-[#0B3D2E]">
          {fmt(actual)} <span className="text-base font-medium">{unit(metric)}</span>
        </div>
        <div className="text-sm text-[#0B3D2E]/70">
          Goal: {fmt(goal)} {unit(metric)}
        </div>
        <span
          className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
            over ? 'bg-red-100 text-red-700' : 'bg-[#B6FF3B]/60 text-[#0B3D2E]'
          }`}
        >
          {cmp.label}
        </span>
      </div>
    </div>
  );
}

/* ---------- Correction pop-up ---------- */

function CorrectionModal({
  entry,
  onClose,
  onSave,
}: {
  entry: UsageEntry;
  onClose: () => void;
  onSave: (water: number, electricity: number, reason: string) => void;
}) {
  const [water, setWater] = useState(String(entry.waterLiters));
  const [electricity, setElectricity] = useState(String(entry.electricityKwh));
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  function save() {
    const result = validateUsageValues(water, electricity, entry.scope, reason, true);
    if (!result.ok) {
      setError(result.error ?? 'Please check the values.');
      return;
    }
    onSave(result.water as number, result.electricity as number, reason.trim());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Correct usage record"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0B3D2E]">Correct this record</h2>
            <p className="text-sm text-[#0B3D2E]/70">
              {entry.date} · {entry.scope === 'household' ? 'Household' : 'Building'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-[#0B3D2E]/10">
            <X size={20} />
          </button>
        </div>

        <p className="mt-3 rounded-xl bg-[#F6FBF4] p-3 text-sm text-[#0B3D2E]">
          Current reading: {fmt(entry.waterLiters)} L and {fmt(entry.electricityKwh)} kWh. Points, ranks and
          progress will be recalculated when you save.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-[#0B3D2E]">
            Correct water (L)
            <input className={`${INPUT} mt-1`} inputMode="decimal" value={water} onChange={(e) => setWater(e.target.value)} />
          </label>
          <label className="text-sm font-medium text-[#0B3D2E]">
            Correct electricity (kWh)
            <input className={`${INPUT} mt-1`} inputMode="decimal" value={electricity} onChange={(e) => setElectricity(e.target.value)} />
          </label>
        </div>
        <label className="mt-3 block text-sm font-medium text-[#0B3D2E]">
          Why is it being corrected?
          <input
            className={`${INPUT} mt-1`}
            placeholder="Example: meter reading had a missing digit"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>

        {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#0B3D2E] hover:bg-[#0B3D2E]/10">
            Cancel
          </button>
          <button type="button" onClick={save} className="rounded-full bg-[#0B3D2E] px-5 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90">
            Save correction
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- The page ---------- */

export function TrackerPage() {
  const {
    state,
    lastCorrectionSummary,
    clearCorrectionSummary,
    addUsageLog,
    correctUsageEntry,
    applyDemoCorrection,
    updateTarget,
  } = useGreenBlockStore();

  const [scope, setScope] = useState<UsageScope>('household');
  const [period, setPeriod] = useState<UsagePeriod>('daily');
  const [metric, setMetric] = useState<Metric>('water');
  const [editing, setEditing] = useState<UsageEntry | null>(null);

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [waterInput, setWaterInput] = useState('');
  const [powerInput, setPowerInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const residentId = state.activeResidentId;
  const targets = state.targets[scope];
  const waterGoal = targets[goalKey(period, 'water')];
  const powerGoal = targets[goalKey(period, 'electricity')];

  const chartData = useMemo(
    () => buildUsageChartData(state.usageEntries, scope, period, state.targets, residentId),
    [state.usageEntries, state.targets, scope, period, residentId]
  );

  const latest = useMemo(
    () => getLatestUsageSummary(state.usageEntries, scope, period, residentId),
    [state.usageEntries, scope, period, residentId]
  );

  const records = useMemo(
    () =>
      state.usageEntries
        .filter((e) => e.scope === scope && (scope === 'building' || e.residentId === residentId))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 30),
    [state.usageEntries, scope, residentId]
  );

  const periodLabel = period === 'daily' ? 'latest day' : 'last 30 days';
  const dailyWaterGoal = targets.dailyWaterLiters;
  const dailyPowerGoal = targets.dailyElectricityKwh;

  /** Flags readings far away from the daily goal so the demo "wrong record" is easy to spot. */
  function looksUnusual(e: UsageEntry) {
    return (
      e.waterLiters < dailyWaterGoal * 0.35 ||
      e.waterLiters > dailyWaterGoal * 2.5 ||
      e.electricityKwh < dailyPowerGoal * 0.35 ||
      e.electricityKwh > dailyPowerGoal * 2.5
    );
  }

  function submitUsage() {
    const result = validateUsageValues(waterInput, powerInput, scope);
    if (!result.ok) {
      setFormError(result.error ?? 'Please check the values.');
      return;
    }
    addUsageLog({
      date,
      scope,
      waterLiters: result.water as number,
      electricityKwh: result.electricity as number,
    });
    setWaterInput('');
    setPowerInput('');
    setFormError(null);
  }

  function renderGoalSlider(m: Metric) {
    const range = SLIDER_RANGE[scope][period][m];
    const current = m === 'water' ? waterGoal : powerGoal;
    const min = Math.min(range.min, current);
    const max = Math.max(range.max, current);
    return (
      <label className="block text-sm font-medium text-[#0B3D2E]">
        <span className="flex justify-between">
          <span>{m === 'water' ? 'Water goal' : 'Electricity goal'}</span>
          <span>
            {fmt(current)} {unit(m)} per {period === 'daily' ? 'day' : 'month'}
          </span>
        </span>
        <input
          type="range"
          className="mt-2 w-full accent-[#0B3D2E]"
          min={min}
          max={max}
          step={range.step}
          value={current}
          onChange={(e) => updateTarget(scope, period, m, Number(e.target.value))}
        />
      </label>
    );
  }

  const chartKey = metric === 'water' ? 'water' : 'electricity';
  const chartGoalKey = metric === 'water' ? 'waterGoal' : 'electricityGoal';
  const barColor = metric === 'water' ? COLORS.aqua : COLORS.green;

  const summary = lastCorrectionSummary;
  const pointDiff = summary ? summary.pointsAfter - summary.pointsBefore : 0;

  const isStaff = state.role === 'staff';

  if (isStaff) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0B3D2E]">Correct Usage Readings</h1>
          <p className="text-sm text-[#0B3D2E]/70">
            Review unusual records and correct them with a valid reason.
          </p>
        </div>

        <div className={`${CARD} lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#0B3D2E]">Recent records</h2>
          </div>
          {records.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
              No records for this view yet.
            </p>
          ) : (
            <ul className="mt-4 max-h-96 divide-y divide-[#0B3D2E]/10 overflow-y-auto pr-1">
              {records.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0B3D2E]">{e.date} ({e.scope})</div>
                    <div className="text-sm text-[#0B3D2E]/80">
                      {fmt(e.waterLiters)} L · {fmt(e.electricityKwh)} kWh
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {e.corrected && (
                      <span className="rounded-full bg-[#B6FF3B]/70 px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E]">Corrected</span>
                    )}
                    {!e.corrected && looksUnusual(e) && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Unusual reading</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(e)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#0B3D2E]/30 px-3 py-1 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10"
                    >
                      <Pencil size={12} /> Correct
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {editing && (
          <CorrectionModal
            entry={editing}
            onClose={() => setEditing(null)}
            onSave={(w, e, reason) => {
              correctUsageEntry(editing.id, w, e, reason);
              setEditing(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + switches */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B3D2E]">Water and electricity</h1>
          <p className="text-sm text-[#0B3D2E]/70">
            Log your usage, set a saving goal and see how you compare. Fix a wrong reading and everything updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedToggle<UsageScope>
            value={scope}
            onChange={setScope}
            options={[
              { value: 'household', label: 'My household' },
              { value: 'building', label: 'Whole building' },
            ]}
          />
          <SegmentedToggle<UsagePeriod>
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'daily', label: 'Daily' },
              { value: 'monthly', label: 'Monthly' },
            ]}
          />
        </div>
      </div>

      {/* Correction summary (shows after any correction) */}
      {summary && (
        <div className="rounded-2xl border-2 border-[#B6FF3B] bg-[#0B3D2E] p-5 text-white shadow-lg" role="status">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#B6FF3B]">Record corrected</h2>
              <p className="text-sm text-white/80">
                {summary.log.date} ({summary.log.scope}) · Reason: {summary.log.reason}
              </p>
            </div>
            <button type="button" onClick={clearCorrectionSummary} aria-label="Dismiss summary" className="rounded-full p-1 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-xs text-white/70">Water</div>
              <div className="font-semibold">
                {fmt(summary.log.oldWaterLiters)} L → {fmt(summary.log.newWaterLiters)} L
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-xs text-white/70">Electricity</div>
              <div className="font-semibold">
                {fmt(summary.log.oldElectricityKwh)} kWh → {fmt(summary.log.newElectricityKwh)} kWh
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-xs text-white/70">Points</div>
              <div className="font-semibold">
                {summary.pointsBefore} → {summary.pointsAfter}{' '}
                <span className={pointDiff < 0 ? 'text-red-300' : 'text-[#B6FF3B]'}>
                  ({pointDiff >= 0 ? '+' : ''}
                  {pointDiff})
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="text-xs text-white/70">Rank</div>
              <div className="font-semibold">
                #{summary.rankBefore} → #{summary.rankAfter}
                <span className="ml-2 text-xs font-normal text-white/70">
                  Block #{summary.blockRankBefore} → #{summary.blockRankAfter}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gauges */}
      <div className="grid gap-4 md:grid-cols-2">
        <UsageGauge metric="water" actual={latest.water} goal={waterGoal} periodLabel={periodLabel} />
        <UsageGauge metric="electricity" actual={latest.electricity} goal={powerGoal} periodLabel={periodLabel} />
      </div>

      {/* Chart + goal sliders */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${CARD} lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#0B3D2E]">Actual use compared with your goal</h2>
            <SegmentedToggle<Metric>
              value={metric}
              onChange={setMetric}
              options={[
                { value: 'water', label: 'Water' },
                { value: 'electricity', label: 'Electricity' },
              ]}
            />
          </div>
          <div className="mt-4 h-72">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl bg-[#F6FBF4] text-sm text-[#0B3D2E]/70">
                No readings yet. Add your first reading below to see your chart.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0B3D2E22" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey={chartKey} name={`Actual (${unit(metric)})`} radius={[6, 6, 0, 0]}>
                    {chartData.map((p) => (
                      <Cell
                        key={p.label}
                        fill={p[chartKey] > p[chartGoalKey] ? COLORS.red : barColor}
                      />
                    ))}
                  </Bar>
                  <Line
                    type="monotone"
                    dataKey={chartGoalKey}
                    name={`Goal (${unit(metric)})`}
                    stroke={COLORS.forest}
                    strokeDasharray="6 4"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
          <p className="mt-2 text-xs text-[#0B3D2E]/70">Red bars are above the goal.</p>
        </div>

        <div className={`${CARD} space-y-5`}>
          <h2 className="font-bold text-[#0B3D2E]">Set your saving goal</h2>
          {renderGoalSlider('water')}
          {renderGoalSlider('electricity')}
          {period === 'daily' && scope === 'household' && (
            <p className="rounded-xl bg-[#F6FBF4] p-3 text-xs text-[#0B3D2E]">
              Daily goals decide which days earn points, so changing them recalculates points.
            </p>
          )}
        </div>
      </div>

      {/* Add a reading + records */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${CARD} space-y-3`}>
          <h2 className="font-bold text-[#0B3D2E]">Add a reading</h2>
          <label className="block text-sm font-medium text-[#0B3D2E]">
            Date
            <input type="date" className={`${INPUT} mt-1`} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-[#0B3D2E]">
            Water used (L)
            <input className={`${INPUT} mt-1`} inputMode="decimal" placeholder="Example: 180" value={waterInput} onChange={(e) => setWaterInput(e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-[#0B3D2E]">
            Electricity used (kWh)
            <input className={`${INPUT} mt-1`} inputMode="decimal" placeholder="Example: 12" value={powerInput} onChange={(e) => setPowerInput(e.target.value)} />
          </label>
          {formError && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
          <button type="button" onClick={submitUsage} className="w-full rounded-full bg-[#0B3D2E] px-4 py-2.5 text-sm font-semibold text-[#B6FF3B] hover:opacity-90">
            Save reading
          </button>
        </div>

        <div className={`${CARD} lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#0B3D2E]">Your records</h2>
            {state.role === 'staff' && (
              <button
                type="button"
                onClick={applyDemoCorrection}
                className="rounded-full border-2 border-[#0B3D2E] px-4 py-1.5 text-sm font-semibold text-[#0B3D2E] hover:bg-[#B6FF3B]"
              >
                Demo correction
              </button>
            )}
          </div>
          {records.length === 0 ? (
            <p className="mt-4 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
              No records for this view yet.
            </p>
          ) : (
            <ul className="mt-4 max-h-80 divide-y divide-[#0B3D2E]/10 overflow-y-auto pr-1">
              {records.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-[#0B3D2E]">{e.date}</div>
                    <div className="text-sm text-[#0B3D2E]/80">
                      {fmt(e.waterLiters)} L · {fmt(e.electricityKwh)} kWh
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {e.corrected && (
                      <span className="rounded-full bg-[#B6FF3B]/70 px-2.5 py-0.5 text-xs font-semibold text-[#0B3D2E]">Corrected</span>
                    )}
                    {!e.corrected && looksUnusual(e) && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Unusual reading</span>
                    )}
                    {state.role === 'staff' && (
                      <button
                        type="button"
                        onClick={() => setEditing(e)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#0B3D2E]/30 px-3 py-1 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10"
                      >
                        <Pencil size={12} /> Correct
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Rules + correction log */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">How points work</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[#0B3D2E]">
            {POINT_RULE_EXPLANATIONS.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Correction log</h2>
          {state.correctionLogs.length === 0 ? (
            <p className="mt-3 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
              No corrections yet. When a reading is fixed, the old and new values are kept here.
            </p>
          ) : (
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {state.correctionLogs.map((c) => (
                <li key={c.id} className="rounded-xl bg-[#F6FBF4] p-3 text-sm text-[#0B3D2E]">
                  <div className="font-semibold">
                    {c.date} ({c.scope})
                  </div>
                  <div>
                    {fmt(c.oldWaterLiters)} L → {fmt(c.newWaterLiters)} L · {fmt(c.oldElectricityKwh)} kWh →{' '}
                    {fmt(c.newElectricityKwh)} kWh
                  </div>
                  <div className="text-xs text-[#0B3D2E]/70">
                    {c.reason} · {new Date(c.correctedAt).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {editing && (
        <CorrectionModal
          entry={editing}
          onClose={() => setEditing(null)}
          onSave={(w, e, reason) => {
            correctUsageEntry(editing.id, w, e, reason);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

export default TrackerPage;
