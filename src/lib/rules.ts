/*
 * Pure calculation rules for points, Eco Score, target comparisons, charts, and rankings.
 * Contains zero UI code so it stays cleanly separated from components.
 */

import {
  BlockInfo,
  GreenBlockState,
  ReportStatus,
  ResidentProfile,
  UsageEntry,
  UsagePeriod,
  UsageScope,
} from '@/data/types';

export const POINT_RULES = {
  REPORT_WASTE: 20,
  BEAT_DAILY_TARGET: 30,
  COMPLETE_CHALLENGE: 50,
} as const;

export const COMMUNITY_GOAL_POINTS = 2000;

export const PIN_COLOR_BY_STATUS: Record<ReportStatus, { hex: string; label: string }> = {
  Pending: { hex: '#EF4444', label: 'Red — Pending' },
  Assigned: { hex: '#EAB308', label: 'Yellow — Assigned' },
  Completed: { hex: '#22C55E', label: 'Green — Completed' },
};

/** Computes the live 0–100 neighborhood Eco Score from waste cleanups, targets, and challenges. */
export function calculateEcoScore(state: GreenBlockState): number {
  const totalReports = state.reports.length || 1;
  const completedReports = state.reports.filter((r) => r.status === 'Completed').length;
  const assignedReports = state.reports.filter((r) => r.status === 'Assigned').length;
  const wasteScore = ((completedReports + assignedReports * 0.5) / totalReports) * 40;

  const hhEntries = state.usageEntries.filter((e) => e.scope === 'household').slice(-14);
  const hhTarget = state.targets.household;
  const beatCount = hhEntries.filter(
    (e) =>
      e.waterLiters <= hhTarget.dailyWaterLiters &&
      e.electricityKwh <= hhTarget.dailyElectricityKwh
  ).length;
  const trackerScore = hhEntries.length > 0 ? (beatCount / hhEntries.length) * 35 : 15;

  const completedChallenges = state.challenges.filter((c) => c.completed).length;
  const joinedProgress = state.challenges.reduce(
    (sum, c) => sum + (c.joined ? c.progress / Math.max(1, c.target) : 0),
    0
  );
  const challengeScore = Math.min(
    25,
    (completedChallenges * 8 + (joinedProgress / Math.max(1, state.challenges.length)) * 18)
  );

  return Math.max(0, Math.min(100, Math.round(wasteScore + trackerScore + challengeScore)));
}

export interface TargetComparison {
  percentDiff: number;
  isUnderOrEqual: boolean;
  label: string;
}

/** Compares actual usage vs saving goal and formats an easy over/under percentage badge. */
export function calculateTargetComparison(actual: number, goal: number): TargetComparison {
  if (goal <= 0) {
    return { percentDiff: 0, isUnderOrEqual: true, label: '0% vs goal' };
  }
  const rawPct = Math.round(((actual - goal) / goal) * 100);
  if (rawPct <= 0) {
    return {
      percentDiff: Math.abs(rawPct),
      isUnderOrEqual: true,
      label: `${Math.abs(rawPct)}% Under Goal`,
    };
  }
  return {
    percentDiff: rawPct,
    isUnderOrEqual: false,
    label: `${rawPct}% Over Goal`,
  };
}

export interface UsageChartPoint {
  label: string;
  water: number;
  waterGoal: number;
  electricity: number;
  electricityGoal: number;
}

/** Formats daily or monthly Recharts-ready usage series for Household or Building mode. */
export function buildUsageChartData(
  entries: UsageEntry[],
  scope: UsageScope,
  period: UsagePeriod,
  targets: GreenBlockState['targets']
): UsageChartPoint[] {
  const scoped = entries
    .filter((e) => e.scope === scope)
    .sort((a, b) => a.date.localeCompare(b.date));

  const scopeTarget = targets[scope];

  if (period === 'daily') {
    return scoped.slice(-14).map((e) => ({
      label: e.date.slice(5),
      water: e.waterLiters,
      waterGoal: scopeTarget.dailyWaterLiters,
      electricity: e.electricityKwh,
      electricityGoal: scopeTarget.dailyElectricityKwh,
    }));
  }

  // Monthly grouping (plus 30-day rolling total when data spans 1–2 calendar months)
  const byMonth = new Map<string, { water: number; electricity: number }>();
  for (const e of scoped) {
    const monthKey = e.date.slice(0, 7);
    const prev = byMonth.get(monthKey) ?? { water: 0, electricity: 0 };
    byMonth.set(monthKey, {
      water: Math.round(prev.water + e.waterLiters),
      electricity: Number((prev.electricity + e.electricityKwh).toFixed(1)),
    });
  }

  return Array.from(byMonth.entries()).map(([month, totals]) => ({
    label: month,
    water: totals.water,
    waterGoal: scopeTarget.monthlyWaterLiters,
    electricity: totals.electricity,
    electricityGoal: scopeTarget.monthlyElectricityKwh,
  }));
}

/** Calculates current period water & electricity totals for target badge summaries. */
export function getLatestUsageSummary(
  entries: UsageEntry[],
  scope: UsageScope,
  period: UsagePeriod
): { water: number; electricity: number } {
  const scoped = entries
    .filter((e) => e.scope === scope)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (scoped.length === 0) {
    return { water: 0, electricity: 0 };
  }

  if (period === 'daily') {
    const latest = scoped[scoped.length - 1];
    return { water: latest.waterLiters, electricity: latest.electricityKwh };
  }

  const last30 = scoped.slice(-30);
  return {
    water: Math.round(last30.reduce((sum, e) => sum + e.waterLiters, 0)),
    electricity: Number(last30.reduce((sum, e) => sum + e.electricityKwh, 0).toFixed(1)),
  };
}

export interface RankedBlock extends BlockInfo {
  totalPoints: number;
}

export function getSortedBlocks(state: GreenBlockState): RankedBlock[] {
  const activeUser = state.residents.find((r) => r.id === state.activeResidentId);
  const extraUserPoints = activeUser ? Math.max(0, state.points - activeUser.basePoints) : 0;

  return state.blocks
    .map((block) => ({
      ...block,
      totalPoints:
        block.basePoints + (activeUser?.blockId === block.id ? extraUserPoints : 0),
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);
}

export interface RankedResident extends ResidentProfile {
  totalPoints: number;
}

export function getSortedResidents(state: GreenBlockState): RankedResident[] {
  return state.residents
    .map((res) => ({
      ...res,
      totalPoints: res.id === state.activeResidentId ? state.points : res.basePoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);
}

export function getCommunityProgress(state: GreenBlockState): {
  totalPoints: number;
  goalPoints: number;
  percent: number;
} {
  const totalPoints = getSortedBlocks(state).reduce((sum, b) => sum + b.totalPoints, 0);
  const percent = Math.min(100, Math.round((totalPoints / COMMUNITY_GOAL_POINTS) * 100));
  return { totalPoints, goalPoints: COMMUNITY_GOAL_POINTS, percent };
}
