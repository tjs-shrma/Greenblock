/*
 * Water & Electricity Tracker (route: /app/tracker)
 * Drop this file into src/pages/TrackerPage.tsx (replace the old placeholder).
 *
 * Everything shown here is read from the store, which derives totals, points and
 * ranks from raw records. So after any correction, every number on this page
 * (and on the other pages) updates by itself.
 */

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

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
        <motion.button
          key={o.value}
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
            value === o.value ? 'bg-[#0B3D2E] text-[#B6FF3B] shadow-md' : 'text-[#0B3D2E] hover:bg-white/60'
          }`}
        >
          {o.label}
        </motion.button>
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
    <motion.div
      whileHover={{ y: -4 }}
      className={`${CARD} flex items-center gap-5 transition-transform duration-200`}
    >
      <div
        className="relative h-32 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#0B3D2E]/30 bg-[#F6FBF4]"
        role="img"
        aria-label={`${metric} usage is ${cmp.label}`}
      >
        <motion.div
          animate={{ height: `${fill}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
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
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="min-w-0"
      >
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
      </motion.div>
    </motion.div>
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Correct usage record"
    >
      <Card className="w-full max-w-md rounded-2xl p-6 shadow-xl animate-in fade-in zoom-in duration-200">
        <CardHeader>
          <div className="flex items-start justify-between mb-2">
            <div>
              <CardTitle>Correct this record</CardTitle>
              <CardDescription>
                {entry.date} · {entry.scope === 'household' ? 'Household' : 'Building'}
              </CardDescription>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1 hover:bg-[#0B3D2E]/10">
              <X size={20} />
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="mt-3 rounded-xl bg-[#F6FBF4] p-3 text-sm text-[#0B3D2E]">
            Current reading: {fmt(entry.waterLiters)} L and {fmt(entry.electricityKwh)} kWh. Points, ranks and
            progress will be recalculated when you save.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-sm font-medium text-[#0B3D2E] block">
              Correct water (L)
              <Input inputMode="decimal" value={water} onChange={(e) => setWater(e.target.value)} className="mt-1" />
            </label>
            <label className="text-sm font-medium text-[#0B3D2E] block">
              Correct electricity (kWh)
              <Input inputMode="decimal" value={electricity} onChange={(e) => setElectricity(e.target.value)} className="mt-1" />
            </label>
          </div>
          <label className="mt-3 block text-sm font-medium text-[#0B3D2E]">
            Why is it being corrected?
            <Input
              placeholder="Example: meter reading had a missing digit"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1"
            />
          </label>

          {error && <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >{error}</motion.p>}

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-[#0B3D2E] hover:bg-[#0B3D2E]/10 transition-colors">
              Cancel
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={save}
              className="bg-[#0B3D2E] px-5 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90 transition-colors"
            >
              Save correction
            </motion.button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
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
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-2xl font-bold text-[#0B3D2E]">Correct Usage Readings</h1>
          <p className="text-sm text-[#0B3D2E]/70">
            Review unusual records and correct them with a valid reason.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="lg:col-span-2">
            <CardHeader>
              <h2 className="font-bold text-[#0B3D2E]">Recent records</h2>
            </CardHeader>
            <CardContent>
              {records.length === 0 ? (
                <p className="mt-4 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
                  No records for this view yet.
                </p>
              ) : (
                <ul className="mt-4 max-h-96 divide-y divide-[#0B3D2E]/10 overflow-y-auto pr-1">
                  {records.map((e) => (
                    <motion.li
                      key={e.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-[#0B3D2E]/20 rounded-lg transition-colors"
                    >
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
                          className="inline-flex items-center gap-1 rounded-full border border-[#0B3D2E]/30 px-3 py-1 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10 transition-colors"
                        >
                          <Pencil size={12} /> Correct
                        </button>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {editing && (
          <AnimatePresence>
            <CorrectionModal
              entry={editing}
              onClose={() => setEditing(null)}
              onSave={(w, e, reason) => {
                correctUsageEntry(editing.id, w, e, reason);
                setEditing(null);
              }}
            />
          </AnimatePresence>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header + switches */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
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
      </motion.div>

      {/* Correction summary (shows after any correction) */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-[#B6FF3B] bg-[#0B3D2E] p-5 text-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-300"
          role="status"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#B6FF3B]">Record corrected</h2>
              <p className="text-sm text-white/80">
                {summary.log.date} ({summary.log.scope}) · Reason: {summary.log.reason}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              onClick={clearCorrectionSummary}
              aria-label="Dismiss summary"
              className="rounded-full p-1 hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </motion.button>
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
        </motion.div>
      )}

      {/* Gauges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-4 md:grid-cols-2"
      >
        <UsageGauge metric="water" actual={latest.water} goal={waterGoal} periodLabel={periodLabel} />
        <UsageGauge metric="electricity" actual={latest.electricity} goal={powerGoal} periodLabel={periodLabel} />
      </motion.div>

      {/* Chart + goal sliders */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid gap-4 lg:grid-cols-3"
      >
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Actual use compared with your goal</CardTitle>
              <SegmentedToggle<Metric>
                value={metric}
                onChange={setMetric}
                options={[
                  { value: 'water', label: 'Water' },
                  { value: 'electricity', label: 'Electricity' },
                ]}
              />
            </div>
          </CardHeader>
          <CardContent className="mt-4 h-72">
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
          </CardContent>
          <p className="mt-2 text-xs text-[#0B3D2E]/70">Red bars are above the goal.</p>
        </Card>

        <Card className="space-y-5">
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">Set your saving goal</CardTitle>
          </CardHeader>
          <CardContent>
            {renderGoalSlider('water')}
            {renderGoalSlider('electricity')}
            {period === 'daily' && scope === 'household' && (
              <p className="rounded-xl bg-[#F6FBF4] p-3 text-xs text-[#0B3D2E]">
                Daily goals decide which days earn points, so changing them recalculates points.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Add a reading + records */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid gap-4 lg:grid-cols-3"
      >
        <Card className="space-y-3">
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">Add a reading</CardTitle>
          </CardHeader>
          <CardContent>
            <label className="block text-sm font-medium text-[#0B3D2E]">
              Date
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-sm font-medium text-[#0B3D2E]">
              Water used (L)
              <Input inputMode="decimal" placeholder="Example: 180" value={waterInput} onChange={(e) => setWaterInput(e.target.value)} className="mt-1" />
            </label>
            <label className="block text-sm font-medium text-[#0B3D2E]">
              Electricity used (kWh)
              <Input inputMode="decimal" placeholder="Example: 12" value={powerInput} onChange={(e) => setPowerInput(e.target.value)} className="mt-1" />
            </label>
            {formError && <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >{formError}</motion.p>}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={submitUsage}
              className="w-full rounded-full bg-[#0B3D2E] px-4 py-2.5 text-sm font-semibold text-[#B6FF3B] hover:opacity-90 transition-colors"
            >
              Save reading
            </motion.button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="font-bold text-[#0B3D2E]">Your records</CardTitle>
              {state.role === 'staff' && (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  onClick={applyDemoCorrection}
                  className="rounded-full border-2 border-[#0B3D2E] px-4 py-1.5 text-sm font-semibold text-[#0B3D2E] hover:bg-[#B6FF3B] transition-colors"
                >
                  Demo correction
                </motion.button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {records.length === 0 ? (
              <p className="mt-4 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
                No records for this view yet.
              </p>
            ) : (
              <ul className="mt-4 max-h-80 divide-y divide-[#0B3D2E]/10 overflow-y-auto pr-1">
                {records.map((e) => (
                  <motion.li
                    key={e.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-[#0B3D2E]/20 rounded-lg transition-colors"
                  >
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
                          className="inline-flex items-center gap-1 rounded-full border border-[#0B3D2E]/30 px-3 py-1 text-xs font-semibold text-[#0B3D2E] hover:bg-[#0B3D2E]/10 transition-colors"
                        >
                          <Pencil size={12} /> Correct
                        </button>
                      )}
                    </div>
                  </motion.li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Rules + correction log */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid gap-4 lg:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">How points work</CardTitle>
          </CardHeader>
          <CardContent className="mt-3">
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#0B3D2E]">
              {POINT_RULE_EXPLANATIONS.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-bold text-[#0B3D2E]">Correction log</CardTitle>
          </CardHeader>
          <CardContent className="mt-3">
            {state.correctionLogs.length === 0 ? (
              <p className="mt-3 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
                No corrections yet. When a reading is fixed, the old and new values are kept here.
              </p>
            ) : (
              <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                {state.correctionLogs.map((c) => (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="rounded-xl bg-[#F6FBF4] p-3 text-sm text-[#0B3D2E]"
                  >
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
                  </motion.li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </motion.div>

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
    </motion.div>
  );
}

export default TrackerPage;
