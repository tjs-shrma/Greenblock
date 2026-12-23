/*
 * Overview / home dashboard (route: /app)
 * Drop this file into src/pages/OverviewPage.tsx.
 * Pulls one summary from each feature so the app feels connected.
 */

import { motion } from 'framer-motion';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { calculateTargetComparison, getLatestUsageSummary } from '@/lib/rules';

const CARD = 'rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm';

const LEVEL_COLOR = {
  Stable: 'bg-[#B6FF3B] text-[#0B3D2E]',
  Watch: 'bg-amber-200 text-amber-900',
  Critical: 'bg-red-200 text-red-800',
} as const;

export function OverviewPage() {
  const { state, ecoScore, activePoints, activeChallenges, rankedResidents, controlMetrics } = useGreenBlockStore();

  const isStaff = state.role === 'staff';

  if (isStaff) {
    const pending = state.reports.filter((r) => r.status === 'Pending').length;
    const assigned = state.reports.filter((r) => r.status === 'Assigned').length;
    const completed = state.reports.filter((r) => r.status === 'Completed').length;
    return (
      <motion.div className="space-y-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <motion.div className="rounded-3xl bg-gradient-to-br from-[#0B3D2E] to-[#134E3A] p-6 text-white shadow-lg sm:p-8" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold sm:text-3xl">Worker Dashboard</h1>
          <p className="mt-1 max-w-md text-sm text-white/75">
            Manage waste reports, correct usage readings, and monitor building control systems.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-white/10 px-3 py-1">Pending: {pending}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">Assigned: {assigned}</span>
            <span className="rounded-full bg-white/10 px-3 py-1">Completed: {completed}</span>
          </div>
        </motion.div>
        <div className="grid gap-4 md:grid-cols-3">
          <a href="/app/waste" className="rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm hover:shadow-md transition">
            <h2 className="font-bold text-[#0B3D2E]">Waste Map</h2>
            <p className="mt-2 text-sm text-[#0B3D2E]/70">View all garbage pins, descriptions, and photos. Mark assigned reports as completed.</p>
          </a>
          <a href="/app/tracker" className="rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm hover:shadow-md transition">
            <h2 className="font-bold text-[#0B3D2E]">Correct Readings</h2>
            <p className="mt-2 text-sm text-[#0B3D2E]/70">Review unusual records and correct them with a valid reason.</p>
          </a>
          <a href="/app/control" className="rounded-2xl border border-[#0B3D2E]/10 bg-white p-5 shadow-sm hover:shadow-md transition">
            <h2 className="font-bold text-[#0B3D2E]">Control System</h2>
            <p className="mt-2 text-sm text-[#0B3D2E]/70">Monitor building resource stability and receive warnings.</p>
          </a>
        </div>
      </motion.div>
    );
  }

  const me = rankedResidents.find((r) => r.id === state.activeResidentId);
  const openReports = state.reports.filter((r) => r.status !== 'Completed' && r.reportedById === state.activeResidentId);
  const pending = state.reports.filter((r) => r.status === 'Pending' && r.reportedById === state.activeResidentId).length;
  const hh = state.targets.household;

  const today = getLatestUsageSummary(state.usageEntries, 'household', 'daily', state.activeResidentId);
  const waterCmp = calculateTargetComparison(today.water, hh.dailyWaterLiters);
  const powerCmp = calculateTargetComparison(today.electricity, hh.dailyElectricityKwh);

  const joined = activeChallenges.filter((c) => c.joined);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#0B3D2E] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Your neighbourhood today</h1>
            <p className="mt-1 max-w-md text-sm text-white/75">
              One view of waste, water, electricity and challenges. Every number updates when records change.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-white/10 px-3 py-1">Points: {activePoints}</span>
              <span className="rounded-full bg-white/10 px-3 py-1">Rank: {me ? `#${me.rank}` : '-'}</span>
              <span className={`rounded-full px-3 py-1 font-semibold ${LEVEL_COLOR[controlMetrics.overallLevel]}`}>
                Resource level: {controlMetrics.overallLevel}
              </span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-6xl font-extrabold text-[#B6FF3B]">{ecoScore}</div>
            <div className="text-sm text-white/75">Eco score out of 100</div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Waste */}
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Waste reports</h2>
          <div className="mt-2 text-4xl font-bold text-[#0B3D2E]">{openReports.length}</div>
          <p className="text-sm text-[#0B3D2E]/70">open reports, {pending} still waiting for a crew</p>
          <a href="/app/waste" className="mt-4 inline-block rounded-full bg-[#0B3D2E] px-4 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90">
            Open waste map
          </a>
        </div>

        {/* Usage */}
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Latest day of use</h2>
          <div className="mt-3 space-y-2 text-sm text-[#0B3D2E]">
            <div className="flex items-center justify-between">
              <span>Water: {today.water.toLocaleString()} L</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${waterCmp.isUnderOrEqual ? 'bg-[#B6FF3B]/60' : 'bg-red-100 text-red-700'}`}>
                {waterCmp.label}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Electricity: {today.electricity.toLocaleString()} kWh</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${powerCmp.isUnderOrEqual ? 'bg-[#B6FF3B]/60' : 'bg-red-100 text-red-700'}`}>
                {powerCmp.label}
              </span>
            </div>
          </div>
          <a href="/app/tracker" className="mt-4 inline-block rounded-full bg-[#0B3D2E] px-4 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90">
            Open tracker
          </a>
        </div>

        {/* Challenges */}
        <div className={CARD}>
          <h2 className="font-bold text-[#0B3D2E]">Your challenges</h2>
          {joined.length === 0 ? (
            <p className="mt-3 rounded-xl bg-[#F6FBF4] p-3 text-sm text-[#0B3D2E]/70">
              You have not joined a challenge yet. Join one to start earning bonus points.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {joined.map((c) => (
                <li key={c.id}>
                  <div className="flex justify-between text-sm text-[#0B3D2E]">
                    <span>{c.title}</span>
                    <span>
                      {c.progress}/{c.target}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#0B3D2E]/10">
                    <div
                      className="h-full rounded-full bg-[#0B3D2E] transition-all duration-700"
                      style={{ width: `${Math.round((c.progress / Math.max(1, c.target)) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <a href="/app/community" className="mt-4 inline-block rounded-full bg-[#0B3D2E] px-4 py-2 text-sm font-semibold text-[#B6FF3B] hover:opacity-90">
            Open challenges
          </a>
        </div>
      </div>

      {/* Activity feed */}
      <div className={CARD}>
        <h2 className="font-bold text-[#0B3D2E]">Recent activity</h2>
        {state.activities.length === 0 ? (
          <p className="mt-3 rounded-xl bg-[#F6FBF4] p-4 text-sm text-[#0B3D2E]/70">
            Nothing yet. Report waste or log a reading to see activity here.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#0B3D2E]/10">
            {state.activities.slice(0, 6).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm text-[#0B3D2E]">
                <span>{a.message}</span>
                <span className="text-xs text-[#0B3D2E]/60">{new Date(a.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default OverviewPage;
