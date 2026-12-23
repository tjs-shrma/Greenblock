/*
 * Latveria Resource Control System (route: /app/control)
 * Drop this file into src/pages/ControlRoomPage.tsx.
 *
 * Every indicator is derived from the usage records, so when a record is
 * corrected the gauges, level and warnings change by themselves.
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { POINT_RULE_EXPLANATIONS, deriveControlMetrics } from '@/lib/rules';
import type { SustainabilityLevel } from '@/data/types';
import { Button } from '@/components/ui/button';

const LEVEL_STYLE: Record<SustainabilityLevel, { color: string; label: string; note: string }> = {
  Stable: { color: '#B6FF3B', label: 'Stable', note: 'Usage is within targets.' },
  Watch: { color: '#FBBF24', label: 'Watch', note: 'Usage is close to or above a target.' },
  Critical: { color: '#F87171', label: 'Critical', note: 'Usage is well above target.' },
};

function stabilityColor(value: number) {
  if (value >= 85) return '#B6FF3B';
  if (value >= 65) return '#FBBF24';
  return '#F87171';
}

function RingGauge({
  title,
  value,
  detail,
  accent,
}: {
  title: string;
  value: number;
  detail: string;
  accent: string;
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, value)) / 100);
  const color = stabilityColor(value);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 transition-transform duration-200 hover:border-white/20"
    >
      <div className="text-sm font-medium text-white/70">{title}</div>
      <div className="mt-3 flex items-center gap-5">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`${title} ${value} percent`}>
            <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" />
            <motion.circle
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              style={{ filter: `drop-shadow(0 0 6px ${color})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold" style={{ color: accent }}>
              {value}%
            </span>
            <span className="text-xs text-white/60">stability</span>
          </div>
        </div>
        <p className="text-sm text-white/80">{detail}</p>
      </div>
    </motion.div>
  );
}

export function ControlRoomPage() {
  const { state, controlMetrics, ecoScore, activePoints, rankedResidents, lastCorrectionSummary, clearCorrectionSummary, applyDemoCorrection } =
    useGreenBlockStore();

  const m = controlMetrics;
  const level = LEVEL_STYLE[m.overallLevel];
  const summary = lastCorrectionSummary;

  /** What the indicators looked like before the last correction (rebuilt from the old values in the log). */
  const before = useMemo(() => {
    if (!summary) return null;
    const log = summary.log;
    const reverted = {
      ...state,
      usageEntries: state.usageEntries.map((e) =>
        e.id === log.entryId
          ? { ...e, waterLiters: log.oldWaterLiters, electricityKwh: log.oldElectricityKwh }
          : e
      ),
    };
    return deriveControlMetrics(reverted);
  }, [summary, state]);

  const openReports = state.reports.filter((r) => r.status !== 'Completed').length;
  const myRank = rankedResidents.find((r) => r.id === state.activeResidentId)?.rank;
  const pointDiff = summary ? summary.pointsAfter - summary.pointsBefore : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 rounded-3xl bg-[#07261D] p-5 text-white shadow-xl sm:p-7"
    >
      {/* Title + overall level */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Latveria Resource Control System</h1>
          <p className="mt-1 text-sm text-white/70">Live view of water and energy stability for your household.</p>
        </div>
        <div
          className="rounded-2xl border px-6 py-3 text-center"
          style={{ borderColor: level.color, boxShadow: `0 0 24px ${level.color}55` }}
        >
          <div className="text-xs text-white/70">Overall sustainability level</div>
          <div className="text-3xl font-extrabold" style={{ color: level.color }}>
            {level.label}
          </div>
          <div className="text-xs text-white/70">{level.note}</div>
        </div>
      </motion.div>

      {/* Warnings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2" aria-live="polite"
      >
        {m.warnings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-[#B6FF3B]/40 bg-[#B6FF3B]/10 px-4 py-3 text-sm text-[#B6FF3B]"
          >
            All clear. Water and electricity use are within target.
          </motion.div>
        ) : (
          m.warnings.map((w) => (
            <motion.div
              key={w}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-red-400/50 bg-red-500/15 px-4 py-3 text-sm text-red-200"
            >
              <span className="font-bold">Warning: </span>
              {w}
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Gauges */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-4 md:grid-cols-2"
      >
        <RingGauge
          title="Water stability"
          value={m.waterStability}
          accent="#06B6D4"
          detail={`Last 7 days average: ${m.recentAvgWater} L per day. Target: ${m.dailyWaterTarget} L per day.`}
        />
        <RingGauge
          title="Energy stability"
          value={m.energyStability}
          accent="#B6FF3B"
          detail={`Last 7 days average: ${m.recentAvgElectricity} kWh per day. Target: ${m.dailyElectricityTarget} kWh per day.`}
        />
      </motion.div>

      {/* Quick numbers */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid gap-3 sm:grid-cols-4"
      >
        {[
          { label: 'Eco score', value: ecoScore },
          { label: 'Your points', value: activePoints },
          { label: 'Your rank', value: myRank ? `#${myRank}` : '-' },
          { label: 'Open waste reports', value: openReports },
        ].map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition-colors"
          >
            <div className="text-xs text-white/60">{s.label}</div>
            <div className="mt-1 text-2xl font-bold text-[#B6FF3B]">{s.value}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Last correction: before and after */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:border-white/20 transition-all"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">What the last correction changed</h2>
          <div className="flex gap-2">
            {summary && (
              <Button variant="outline" size="sm" onClick={clearCorrectionSummary} className="text-white/80 hover:bg-white/10 hover:text-white">
                Clear
              </Button>
            )}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={applyDemoCorrection}
              className="rounded-full bg-[#B6FF3B] px-4 py-1.5 text-sm font-semibold text-[#0B3D2E] hover:opacity-90 transition-colors"
            >
              Demo correction
            </motion.button>
          </div>
        </div>

        {!summary || !before ? (
          <p className="mt-3 text-sm text-white/70">
            No correction yet. Press Demo correction, or fix a reading on the Water and electricity page, to see how
            totals, points and stability change.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-white/80">
              {summary.log.date} ({summary.log.scope}): {summary.log.oldWaterLiters} L / {summary.log.oldElectricityKwh} kWh
              became {summary.log.newWaterLiters} L / {summary.log.newElectricityKwh} kWh. Reason: {summary.log.reason}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-xl bg-white/10 p-3"
              >
                <div className="text-xs text-white/60">Water stability</div>
                <div className="font-semibold">
                  {before.waterStability}% → {m.waterStability}%
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-xl bg-white/10 p-3"
              >
                <div className="text-xs text-white/60">Energy stability</div>
                <div className="font-semibold">
                  {before.energyStability}% → {m.energyStability}%
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-xl bg-white/10 p-3"
              >
                <div className="text-xs text-white/60">Level</div>
                <div className="font-semibold">
                  {before.overallLevel} → {m.overallLevel}
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="rounded-xl bg-white/10 p-3"
              >
                <div className="text-xs text-white/60">Points</div>
                <div className="font-semibold">
                  {summary.pointsBefore} → {summary.pointsAfter}{' '}
                  <span className={pointDiff < 0 ? 'text-red-300' : 'text-[#B6FF3B]'}>
                    ({pointDiff >= 0 ? '+' : ''}
                    {pointDiff})
                  </span>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="rounded-xl bg-white/10 p-3"
              >
                <div className="text-xs text-white/60">Rank</div>
                <div className="font-semibold">
                  #{summary.rankBefore} → #{summary.rankAfter}
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Rules */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="text-lg font-bold">How points and ranks work</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/80">
          {POINT_RULE_EXPLANATIONS.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export default ControlRoomPage;
