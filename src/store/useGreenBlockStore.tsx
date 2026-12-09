/*
 * Central GreenBlock state store (React Context).
 * Holds all app data, saves to localStorage, and connects waste reports,
 * water/electricity targets, challenges, points, and the top-bar Eco Score.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityEvent,
  Challenge,
  GreenBlockState,
  ReportStatus,
  UsagePeriod,
  UsageScope,
  UserRole,
  WasteCategory,
  WasteReport,
} from '@/data/types';
import {
  calculateEcoScore,
  getCommunityProgress,
  getSortedBlocks,
  getSortedResidents,
  POINT_RULES,
  RankedBlock,
  RankedResident,
} from '@/lib/rules';
import {
  loadGreenBlockState,
  resetGreenBlockStorage,
  saveGreenBlockState,
} from '@/lib/storage';

export interface AddReportInput {
  title: string;
  category: WasteCategory;
  location: string;
  blockId: string;
  x: number;
  y: number;
  photoDataUrl?: string;
}

export interface AddUsageInput {
  date: string;
  scope: UsageScope;
  waterLiters: number;
  electricityKwh: number;
}

interface GreenBlockContextValue {
  state: GreenBlockState;
  ecoScore: number;
  rankedBlocks: RankedBlock[];
  rankedResidents: RankedResident[];
  communityProgress: { totalPoints: number; goalPoints: number; percent: number };
  storageError: string | null;
  lastNotice: string | null;
  dismissStorageError: () => void;
  dismissNotice: () => void;
  setRole: (role: UserRole) => void;
  addReport: (input: AddReportInput) => void;
  updateReportStatus: (reportId: string, nextStatus: ReportStatus) => void;
  addUsageLog: (input: AddUsageInput) => void;
  updateTarget: (
    scope: UsageScope,
    period: UsagePeriod,
    metric: 'water' | 'electricity',
    value: number
  ) => void;
  joinChallenge: (challengeId: string) => void;
  completeChallengeStep: (challengeId: string) => void;
  resetDemo: () => void;
}

const GreenBlockContext = createContext<GreenBlockContextValue | null>(null);

/** Advances matching joined challenges and awards +50 pts when a challenge finishes. */
function applyChallengeProgress(
  challenges: Challenge[],
  trigger: 'report_waste' | 'beat_target'
): { nextChallenges: Challenge[]; bonusPoints: number; completedTitles: string[] } {
  let bonusPoints = 0;
  const completedTitles: string[] = [];

  const nextChallenges = challenges.map((ch) => {
    if (!ch.joined || ch.completed || ch.autoTrigger !== trigger) {
      return ch;
    }
    const nextProgress = Math.min(ch.target, ch.progress + 1);
    const justCompleted = nextProgress >= ch.target;
    if (justCompleted) {
      bonusPoints += POINT_RULES.COMPLETE_CHALLENGE;
      completedTitles.push(ch.title);
    }
    return {
      ...ch,
      progress: nextProgress,
      completed: justCompleted,
    };
  });

  return { nextChallenges, bonusPoints, completedTitles };
}

function makeActivity(
  message: string,
  pointsDelta: number,
  source: ActivityEvent['source']
): ActivityEvent {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    message,
    pointsDelta,
    source,
    createdAt: new Date().toISOString(),
  };
}

export function GreenBlockProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GreenBlockState>(() => loadGreenBlockState());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [lastNotice, setLastNotice] = useState<string | null>(null);

  useEffect(() => {
    const result = saveGreenBlockState(state);
    if (!result.ok && result.error) {
      setStorageError(result.error);
    }
  }, [state]);

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
  };

  const addReport = (input: AddReportInput) => {
    setState((prev) => {
      const activeUser = prev.residents.find((r) => r.id === prev.activeResidentId);
      const now = new Date().toISOString();
      const newReport: WasteReport = {
        id: `rep-${Date.now()}`,
        title: input.title.trim() || `${input.category} waste near ${input.location}`,
        category: input.category,
        location: input.location,
        blockId: input.blockId,
        x: input.x,
        y: input.y,
        status: 'Pending',
        photoDataUrl: input.photoDataUrl,
        reportedBy: activeUser?.name ?? 'Resident',
        createdAt: now,
        updatedAt: now,
      };

      const { nextChallenges, bonusPoints, completedTitles } = applyChallengeProgress(
        prev.challenges,
        'report_waste'
      );

      const earned = POINT_RULES.REPORT_WASTE + bonusPoints;
      const newActivities: ActivityEvent[] = [
        makeActivity(`Reported ${input.category} issue at ${input.location}`, POINT_RULES.REPORT_WASTE, 'waste'),
      ];
      for (const title of completedTitles) {
        newActivities.unshift(
          makeActivity(`Completed challenge: ${title}`, POINT_RULES.COMPLETE_CHALLENGE, 'challenge')
        );
      }

      setLastNotice(
        bonusPoints > 0
          ? `+${earned} pts! Waste reported and challenge completed.`
          : `+${POINT_RULES.REPORT_WASTE} pts awarded for reporting ${input.category} waste.`
      );

      return {
        ...prev,
        points: prev.points + earned,
        reports: [newReport, ...prev.reports],
        challenges: nextChallenges,
        activities: [...newActivities, ...prev.activities].slice(0, 30),
      };
    });
  };

  const updateReportStatus = (reportId: string, nextStatus: ReportStatus) => {
    setState((prev) => {
      const target = prev.reports.find((r) => r.id === reportId);
      if (!target || target.status === nextStatus) return prev;

      const updatedReports = prev.reports.map((r) =>
        r.id === reportId
          ? { ...r, status: nextStatus, updatedAt: new Date().toISOString() }
          : r
      );

      setLastNotice(`Report marked as ${nextStatus}. Eco Score updated.`);

      return {
        ...prev,
        reports: updatedReports,
        activities: [
          makeActivity(
            `Staff updated "${target.title}" to ${nextStatus}`,
            0,
            'staff'
          ),
          ...prev.activities,
        ].slice(0, 30),
      };
    });
  };

  const addUsageLog = (input: AddUsageInput) => {
    setState((prev) => {
      const scopeTargets = prev.targets[input.scope];
      const beatWater = input.waterLiters <= scopeTargets.dailyWaterLiters;
      const beatPower = input.electricityKwh <= scopeTargets.dailyElectricityKwh;
      const beatBoth = beatWater && beatPower;

      const existing = prev.usageEntries.find(
        (e) => e.date === input.date && e.scope === input.scope
      );
      const alreadyAwarded = existing?.targetBonusAwarded ?? false;
      const shouldAwardTargetBonus = beatBoth && !alreadyAwarded;

      let bonusPoints = shouldAwardTargetBonus ? POINT_RULES.BEAT_DAILY_TARGET : 0;
      let nextChallenges = prev.challenges;
      const newActivities: ActivityEvent[] = [];

      if (shouldAwardTargetBonus) {
        const res = applyChallengeProgress(prev.challenges, 'beat_target');
        nextChallenges = res.nextChallenges;
        bonusPoints += res.bonusPoints;

        newActivities.push(
          makeActivity(
            `Beat daily ${input.scope} saving goal (${input.date})`,
            POINT_RULES.BEAT_DAILY_TARGET,
            'tracker'
          )
        );
        for (const title of res.completedTitles) {
          newActivities.unshift(
            makeActivity(`Completed challenge: ${title}`, POINT_RULES.COMPLETE_CHALLENGE, 'challenge')
          );
        }
      } else {
        newActivities.push(
          makeActivity(
            `Logged ${input.scope} usage for ${input.date}: ${input.waterLiters}L, ${input.electricityKwh} kWh`,
            0,
            'tracker'
          )
        );
      }

      const updatedEntries = existing
        ? prev.usageEntries.map((e) =>
            e.id === existing.id
              ? {
                  ...e,
                  waterLiters: input.waterLiters,
                  electricityKwh: input.electricityKwh,
                  targetBonusAwarded: e.targetBonusAwarded || shouldAwardTargetBonus,
                }
              : e
          )
        : [
            ...prev.usageEntries,
            {
              id: `usage-${input.scope}-${input.date}`,
              date: input.date,
              scope: input.scope,
              waterLiters: input.waterLiters,
              electricityKwh: input.electricityKwh,
              targetBonusAwarded: shouldAwardTargetBonus,
            },
          ];

      setLastNotice(
        shouldAwardTargetBonus
          ? `+${bonusPoints} pts! Usage stayed under your saving goal.`
          : `Saved ${input.scope} usage for ${input.date}.`
      );

      return {
        ...prev,
        points: prev.points + bonusPoints,
        usageEntries: updatedEntries,
        challenges: nextChallenges,
        activities: [...newActivities, ...prev.activities].slice(0, 30),
      };
    });
  };

  const updateTarget = (
    scope: UsageScope,
    period: UsagePeriod,
    metric: 'water' | 'electricity',
    value: number
  ) => {
    setState((prev) => {
      const current = prev.targets[scope];
      const nextScopeTargets = { ...current };
      if (period === 'daily' && metric === 'water') {
        nextScopeTargets.dailyWaterLiters = value;
      } else if (period === 'daily' && metric === 'electricity') {
        nextScopeTargets.dailyElectricityKwh = value;
      } else if (period === 'monthly' && metric === 'water') {
        nextScopeTargets.monthlyWaterLiters = value;
      } else {
        nextScopeTargets.monthlyElectricityKwh = value;
      }

      return {
        ...prev,
        targets: {
          ...prev.targets,
          [scope]: nextScopeTargets,
        },
      };
    });
  };

  const joinChallenge = (challengeId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) =>
        c.id === challengeId ? { ...c, joined: true } : c
      ),
    }));
    setLastNotice('Joined challenge! Complete actions to earn +50 pts.');
  };

  const completeChallengeStep = (challengeId: string) => {
    setState((prev) => {
      const target = prev.challenges.find((c) => c.id === challengeId);
      if (!target || target.completed) return prev;

      const nextProgress = Math.min(target.target, target.progress + 1);
      const justCompleted = nextProgress >= target.target;
      const earned = justCompleted ? POINT_RULES.COMPLETE_CHALLENGE : 0;

      setLastNotice(
        justCompleted
          ? `+${earned} pts! Completed "${target.title}".`
          : `Progress logged on "${target.title}" (${nextProgress}/${target.target}).`
      );

      return {
        ...prev,
        points: prev.points + earned,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId
            ? { ...c, joined: true, progress: nextProgress, completed: justCompleted }
            : c
        ),
        activities: justCompleted
          ? [
              makeActivity(
                `Completed challenge: ${target.title}`,
                POINT_RULES.COMPLETE_CHALLENGE,
                'challenge'
              ),
              ...prev.activities,
            ].slice(0, 30)
          : prev.activities,
      };
    });
  };

  const resetDemo = () => {
    const fresh = resetGreenBlockStorage();
    setState(fresh);
    setStorageError(null);
    setLastNotice('Demo data reset to fresh 30-day sample data.');
  };

  const value = useMemo<GreenBlockContextValue>(
    () => ({
      state,
      ecoScore: calculateEcoScore(state),
      rankedBlocks: getSortedBlocks(state),
      rankedResidents: getSortedResidents(state),
      communityProgress: getCommunityProgress(state),
      storageError,
      lastNotice,
      dismissStorageError: () => setStorageError(null),
      dismissNotice: () => setLastNotice(null),
      setRole,
      addReport,
      updateReportStatus,
      addUsageLog,
      updateTarget,
      joinChallenge,
      completeChallengeStep,
      resetDemo,
    }),
    [state, storageError, lastNotice]
  );

  return <GreenBlockContext.Provider value={value}>{children}</GreenBlockContext.Provider>;
}

export function useGreenBlockStore() {
  const ctx = useContext(GreenBlockContext);
  if (!ctx) {
    throw new Error('useGreenBlockStore must be used inside GreenBlockProvider');
  }
  return ctx;
}
