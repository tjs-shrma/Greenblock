/*
 * Pure calculation rules for GreenBlock.
 * Every point total, challenge progress, ranking, Eco Score, and control-room stability level
 * is derived directly from raw records here (never stored as running numbers).
 */

import {
  BlockInfo,
  ControlMetrics,
  DerivedChallenge,
  GreenBlockState,
  ReportStatus,
  ResidentProfile,
  SustainabilityLevel,
  UsageEntry,
  UsagePeriod,
  UsageScope,
} from '@/data/types';

export const POINT_RULES = {
  REPORT_WASTE: 20,
  BEAT_DAILY_TARGET: 30,
  COMPLETE_CHALLENGE: 50,
} as const;

export const COMMUNITY_GOAL_POINTS = 1500;

/** Plain-English rules displayed on both the Tracker page and Latveria Control page. */
export const POINT_RULE_EXPLANATIONS: string[] = [
  `Report a neighborhood waste issue = +${POINT_RULES.REPORT_WASTE} pts`,
  `Each day your household water AND electricity stay at or below daily targets = +${POINT_RULES.BEAT_DAILY_TARGET} pts (editing/correcting a record adds or removes these points automatically)`,
  `Complete a joined challenge target = +${POINT_RULES.COMPLETE_CHALLENGE} pts`,
  'Rankings & ties: equal points share the same rank (e.g., two #3s, next is #5) and are sorted alphabetically by name.',
];

export const PIN_COLOR_BY_STATUS: Record<ReportStatus, { hex: string; label: string }> = {
  Pending: { hex: '#EF4444', label: 'Red — Pending' },
  Assigned: { hex: '#EAB308', label: 'Yellow — Assigned' },
  Completed: { hex: '#22C55E', label: 'Green — Completed' },
};

/** Derives challenge progress and completion for any resident directly from raw records. */
export function deriveChallengesForResident(
  state: GreenBlockState,
  residentId: string
): DerivedChallenge[] {
  const joinedIds = new Set(state.joinedChallengesByResident[residentId] ?? []);
  const hhTarget = state.targets.household;
  const beatDaysCount = state.usageEntries.filter(
    (e) =>
      e.scope === 'household' &&
      e.residentId === residentId &&
      e.waterLiters <= hhTarget.dailyWaterLiters &&
      e.electricityKwh <= hhTarget.dailyElectricityKwh
  ).length;

  return state.challenges.map((ch) => {
    const manualCount = state.manualChallengeActions.filter(
      (a) => a.challengeId === ch.id && a.residentId === residentId
    ).length;

    let progress = manualCount;
    if (ch.autoTrigger === 'report_waste') {
      const matchingReports = state.reports.filter(
        (r) =>
          r.reportedById === residentId &&
          (!ch.autoTriggerCategory || r.category === ch.autoTriggerCategory)
      ).length;
      progress = matchingReports + manualCount;
    } else if (ch.autoTrigger === 'beat_target') {
      progress = beatDaysCount + manualCount;
    }

    const clampedProgress = Math.min(ch.target, progress);
    const joined = joinedIds.has(ch.id);
    const completed = joined && clampedProgress >= ch.target;

    return {
      ...ch,
      joined,
      progress: clampedProgress,
      completed,
    };
  });
}

/** Derives a single resident's total points purely from their reports, usage entries, and completed challenges. */
export function deriveResidentPoints(state: GreenBlockState, residentId: string): number {
  const reportCount = state.reports.filter((r) => r.reportedById === residentId).length;

  const hhTarget = state.targets.household;
  const beatDaysCount = state.usageEntries.filter(
    (e) =>
      e.scope === 'household' &&
      e.residentId === residentId &&
      e.waterLiters <= hhTarget.dailyWaterLiters &&
      e.electricityKwh <= hhTarget.dailyElectricityKwh
  ).length;

  const completedChallenges = deriveChallengesForResident(state, residentId).filter(
    (c) => c.completed
  ).length;

  return (
    reportCount * POINT_RULES.REPORT_WASTE +
    beatDaysCount * POINT_RULES.BEAT_DAILY_TARGET +
    completedChallenges * POINT_RULES.COMPLETE_CHALLENGE
  );
}

export interface RankedResident extends ResidentProfile {
  totalPoints: number;
  rank: number;
}

/** Fair competition ranking (ties share the same rank, sorted alphabetically by name). */
export function getSortedResidents(state: GreenBlockState): RankedResident[] {
  const withPoints = state.residents
    .map((res) => ({
      ...res,
      totalPoints: deriveResidentPoints(state, res.id),
    }))
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name);
    });

  let currentRank = 1;
  return withPoints.map((item, idx) => {
    if (idx > 0 && item.totalPoints < withPoints[idx - 1].totalPoints) {
      currentRank = idx + 1;
    }
    return { ...item, rank: currentRank };
  });
}

export interface RankedBlock extends BlockInfo {
  totalPoints: number;
  rank: number;
}

/** Derives block points by summing all residents in that block, with fair tie ranking. */
export function getSortedBlocks(state: GreenBlockState): RankedBlock[] {
  const residentsWithPoints = getSortedResidents(state);

  const withPoints = state.blocks
    .map((block) => {
      const sum = residentsWithPoints
        .filter((r) => r.blockId === block.id)
        .reduce((acc, r) => acc + r.totalPoints, 0);
      return { ...block, totalPoints: sum };
    })
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name);
    });

  let currentRank = 1;
  return withPoints.map((item, idx) => {
    if (idx > 0 && item.totalPoints < withPoints[idx - 1].totalPoints) {
      currentRank = idx + 1;
    }
    return { ...item, rank: currentRank };
  });
}

/** Derives the live 0–100 neighborhood Eco Score from waste cleanups, recent usage vs targets, and challenges. */
export function calculateEcoScore(state: GreenBlockState): number {
  const totalReports = state.reports.length || 1;
  const completedReports = state.reports.filter((r) => r.status === 'Completed').length;
  const assignedReports = state.reports.filter((r) => r.status === 'Assigned').length;
  const wasteScore = ((completedReports + assignedReports * 0.5) / totalReports) * 35;

  const activeEntries = state.usageEntries
    .filter((e) => e.scope === 'household' && e.residentId === state.activeResidentId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  const hhTarget = state.targets.household;
  const avgWater =
    activeEntries.reduce((s, e) => s + e.waterLiters, 0) / Math.max(1, activeEntries.length);
  const avgPower =
    activeEntries.reduce((s, e) => s + e.electricityKwh, 0) / Math.max(1, activeEntries.length);

  const waterRatio = Math.min(1.5, avgWater / Math.max(1, hhTarget.dailyWaterLiters));
  const powerRatio = Math.min(1.5, avgPower / Math.max(1, hhTarget.dailyElectricityKwh));
  const usageEfficiency = Math.max(0, 1 - Math.max(0, (waterRatio + powerRatio) / 2 - 0.85));
  const trackerScore = usageEfficiency * 40;

  const derivedChallenges = deriveChallengesForResident(state, state.activeResidentId);
  const completedCount = derivedChallenges.filter((c) => c.completed).length;
  const progressSum = derivedChallenges.reduce(
    (sum, c) => sum + (c.joined ? c.progress / Math.max(1, c.target) : 0),
    0
  );
  const challengeScore = Math.min(
    25,
    completedCount * 7 + (progressSum / Math.max(1, derivedChallenges.length)) * 14
  );

  return Math.max(0, Math.min(100, Math.round(wasteScore + trackerScore + challengeScore)));
}

/** Derives Water Stability, Energy Stability, and Overall Sustainability Level for /app/control. */
export function deriveControlMetrics(state: GreenBlockState): ControlMetrics {
  const recent = state.usageEntries
    .filter((e) => e.scope === 'household' && e.residentId === state.activeResidentId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  const hhTarget = state.targets.household;
  const recentAvgWater = Math.round(
    recent.reduce((s, e) => s + e.waterLiters, 0) / Math.max(1, recent.length)
  );
  const recentAvgElectricity = Number(
    (recent.reduce((s, e) => s + e.electricityKwh, 0) / Math.max(1, recent.length)).toFixed(1)
  );

  // Stability % drops smoothly as recent average exceeds daily saving target
  const waterOverRatio = Math.max(
    0,
    (recentAvgWater - hhTarget.dailyWaterLiters) / Math.max(1, hhTarget.dailyWaterLiters)
  );
  const energyOverRatio = Math.max(
    0,
    (recentAvgElectricity - hhTarget.dailyElectricityKwh) /
      Math.max(1, hhTarget.dailyElectricityKwh)
  );

  const waterStability = Math.max(0, Math.min(100, Math.round(100 - waterOverRatio * 140)));
  const energyStability = Math.max(0, Math.min(100, Math.round(100 - energyOverRatio * 140)));

  const waterOverTarget = recentAvgWater > hhTarget.dailyWaterLiters;
  const energyOverTarget = recentAvgElectricity > hhTarget.dailyElectricityKwh;

  const minStability = Math.min(waterStability, energyStability);
  let overallLevel: SustainabilityLevel = 'Stable';
  if (minStability < 65) {
    overallLevel = 'Critical';
  } else if (minStability < 85 || waterOverTarget || energyOverTarget) {
    overallLevel = 'Watch';
  }

  const warnings: string[] = [];
  if (waterOverTarget) {
    warnings.push(
      `Water usage (${recentAvgWater} L/day avg) exceeds target (${hhTarget.dailyWaterLiters} L/day).`
    );
  }
  if (energyOverTarget) {
    warnings.push(
      `Electricity usage (${recentAvgElectricity} kWh/day avg) exceeds target (${hhTarget.dailyElectricityKwh} kWh/day).`
    );
  }

  return {
    waterStability,
    energyStability,
    overallLevel,
    waterOverTarget,
    energyOverTarget,
    recentAvgWater,
    recentAvgElectricity,
    dailyWaterTarget: hhTarget.dailyWaterLiters,
    dailyElectricityTarget: hhTarget.dailyElectricityKwh,
    warnings,
  };
}

export interface TargetComparison {
  percentDiff: number;
  isUnderOrEqual: boolean;
  label: string;
}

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

export function buildUsageChartData(
  entries: UsageEntry[],
  scope: UsageScope,
  period: UsagePeriod,
  targets: GreenBlockState['targets'],
  residentId?: string
): UsageChartPoint[] {
  const scoped = entries
    .filter((e) => {
      if (e.scope !== scope) return false;
      if (scope === 'household' && residentId && e.residentId !== residentId) return false;
      return true;
    })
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

export function getLatestUsageSummary(
  entries: UsageEntry[],
  scope: UsageScope,
  period: UsagePeriod,
  residentId?: string
): { water: number; electricity: number } {
  const scoped = entries
    .filter((e) => {
      if (e.scope !== scope) return false;
      if (scope === 'household' && residentId && e.residentId !== residentId) return false;
      return true;
    })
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

export function getCommunityProgress(state: GreenBlockState): {
  totalPoints: number;
  goalPoints: number;
  percent: number;
} {
  const totalPoints = getSortedBlocks(state).reduce((sum, b) => sum + b.totalPoints, 0);
  const percent = Math.min(100, Math.round((totalPoints / COMMUNITY_GOAL_POINTS) * 100));
  return { totalPoints, goalPoints: COMMUNITY_GOAL_POINTS, percent };
}

export interface UsageValidationResult {
  ok: boolean;
  water?: number;
  electricity?: number;
  error?: string;
}

/** Validates user-entered or corrected water/electricity readings against realistic limits. */
export function validateUsageValues(
  waterInput: string,
  electricityInput: string,
  scope: UsageScope,
  reasonInput?: string,
  requireReason = false
): UsageValidationResult {
  const wTrim = waterInput.trim();
  const eTrim = electricityInput.trim();

  if (!wTrim || !eTrim) {
    return { ok: false, error: 'Please enter both water and electricity values (cannot be empty).' };
  }

  const water = Number(wTrim);
  const electricity = Number(eTrim);

  if (!Number.isFinite(water) || !Number.isFinite(electricity)) {
    return { ok: false, error: 'Please enter valid numbers for water and electricity.' };
  }

  if (water <= 0 || electricity <= 0) {
    return {
      ok: false,
      error: 'Values must be greater than 0 (negative or zero readings are not allowed).',
    };
  }

  const maxWater = scope === 'household' ? 5000 : 50000;
  const maxPower = scope === 'household' ? 250 : 5000;

  if (water > maxWater) {
    return {
      ok: false,
      error: `Water reading looks extreme (${water} L). Max allowed for ${scope} is ${maxWater.toLocaleString()} L/day.`,
    };
  }

  if (electricity > maxPower) {
    return {
      ok: false,
      error: `Electricity reading looks extreme (${electricity} kWh). Max allowed for ${scope} is ${maxPower.toLocaleString()} kWh/day.`,
    };
  }

  if (requireReason && (!reasonInput || reasonInput.trim().length < 3)) {
    return {
      ok: false,
      error: 'Please enter a short reason (at least 3 characters) for the correction log.',
    };
  }

  return {
    ok: true,
    water: Math.round(water),
    electricity: Number(electricity.toFixed(1)),
  };
}
