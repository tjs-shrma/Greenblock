/*
 * Central GreenBlock state store (React Context).
 * Stores ONLY raw records in localStorage and derives all points, rankings,
 * challenges, Eco Score, and control-room stability live from rules.ts.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PLANTED_TYPO_ENTRY_ID } from '@/data/sampleData';
import {
  ActivityEvent,
  ControlMetrics,
  CorrectionLogEntry,
  CorrectionSummary,
  DerivedChallenge,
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
  deriveChallengesForResident,
  deriveControlMetrics,
  deriveResidentPoints,
  getCommunityProgress,
  getSortedBlocks,
  getSortedResidents,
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
  activePoints: number;
  activeChallenges: DerivedChallenge[];
  ecoScore: number;
  controlMetrics: ControlMetrics;
  rankedBlocks: RankedBlock[];
  rankedResidents: RankedResident[];
  communityProgress: { totalPoints: number; goalPoints: number; percent: number };
  storageError: string | null;
  lastNotice: string | null;
  lastCorrectionSummary: CorrectionSummary | null;
  dismissStorageError: () => void;
  dismissNotice: () => void;
  clearCorrectionSummary: () => void;
  setRole: (role: UserRole) => void;
  addReport: (input: AddReportInput) => void;
  updateReportStatus: (reportId: string, nextStatus: ReportStatus) => void;
  addUsageLog: (input: AddUsageInput) => void;
  correctUsageEntry: (
    entryId: string,
    newWaterLiters: number,
    newElectricityKwh: number,
    reason: string
  ) => void;
  applyDemoCorrection: () => void;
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

function makeActivity(message: string, source: ActivityEvent['source']): ActivityEvent {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    message,
    source,
    createdAt: new Date().toISOString(),
  };
}

export function GreenBlockProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GreenBlockState>(() => loadGreenBlockState());
  const [storageError, setStorageError] = useState<string | null>(null);
  const [lastNotice, setLastNotice] = useState<string | null>(null);
  const [lastCorrectionSummary, setLastCorrectionSummary] = useState<CorrectionSummary | null>(null);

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
      const pointsBefore = deriveResidentPoints(prev, prev.activeResidentId);
      const now = new Date().toISOString();

      const newReport: WasteReport = {
        id: `rep-${Date.now()}`,
        title: input.title.trim() || `${input.category} waste near ${input.location}`,
        category: input.category,
        location: input.location.trim() || 'Neighborhood Block',
        blockId: input.blockId,
        x: input.x,
        y: input.y,
        status: 'Pending',
        photoDataUrl: input.photoDataUrl,
        reportedById: prev.activeResidentId,
        reportedBy: activeUser?.name ?? 'Resident',
        createdAt: now,
        updatedAt: now,
      };

      const nextState: GreenBlockState = {
        ...prev,
        reports: [newReport, ...prev.reports],
        activities: [
          makeActivity(`Reported ${input.category} issue at ${newReport.location}`, 'waste'),
          ...prev.activities,
        ].slice(0, 30),
      };

      const pointsAfter = deriveResidentPoints(nextState, prev.activeResidentId);
      const delta = pointsAfter - pointsBefore;
      setLastNotice(
        delta > 0
          ? `Report saved! Derived points increased by +${delta} pts.`
          : 'Waste report saved to map.'
      );

      return nextState;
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

      setLastNotice(`Report marked as ${nextStatus}. Map pin and Eco Score updated.`);

      return {
        ...prev,
        reports: updatedReports,
        activities: [
          makeActivity(`Staff updated "${target.title}" to ${nextStatus}`, 'staff'),
          ...prev.activities,
        ].slice(0, 30),
      };
    });
  };

  const addUsageLog = (input: AddUsageInput) => {
    setState((prev) => {
      const pointsBefore = deriveResidentPoints(prev, prev.activeResidentId);
      const activeUser = prev.residents.find((r) => r.id === prev.activeResidentId);

      const existing = prev.usageEntries.find(
        (e) =>
          e.date === input.date &&
          e.scope === input.scope &&
          (input.scope === 'building' || e.residentId === prev.activeResidentId)
      );

      const updatedEntries = existing
        ? prev.usageEntries.map((e) =>
            e.id === existing.id
              ? {
                  ...e,
                  waterLiters: input.waterLiters,
                  electricityKwh: input.electricityKwh,
                }
              : e
          )
        : [
            ...prev.usageEntries,
            {
              id: `usage-${input.scope}-${input.date}-${Date.now()}`,
              date: input.date,
              scope: input.scope,
              residentId: input.scope === 'household' ? prev.activeResidentId : undefined,
              blockId: activeUser?.blockId ?? 'block-a',
              waterLiters: input.waterLiters,
              electricityKwh: input.electricityKwh,
            },
          ];

      const nextState: GreenBlockState = {
        ...prev,
        usageEntries: updatedEntries,
        activities: [
          makeActivity(
            `Logged ${input.scope} usage (${input.date}): ${input.waterLiters}L, ${input.electricityKwh} kWh`,
            'tracker'
          ),
          ...prev.activities,
        ].slice(0, 30),
      };

      const pointsAfter = deriveResidentPoints(nextState, prev.activeResidentId);
      const delta = pointsAfter - pointsBefore;
      setLastNotice(
        delta > 0
          ? `Saved ${input.scope} usage! +${delta} pts earned for beating daily goals.`
          : `Saved ${input.scope} usage for ${input.date}.`
      );

      return nextState;
    });
  };

  const correctUsageEntry = (
    entryId: string,
    newWaterLiters: number,
    newElectricityKwh: number,
    reason: string
  ) => {
    setState((prev) => {
      const target = prev.usageEntries.find((e) => e.id === entryId);
      if (!target) return prev;

      const targetResidentId = target.residentId ?? prev.activeResidentId;
      const residentsBefore = getSortedResidents(prev);
      const blocksBefore = getSortedBlocks(prev);
      const userBefore = residentsBefore.find((r) => r.id === targetResidentId);
      const blockBefore = blocksBefore.find((b) => b.id === (target.blockId ?? userBefore?.blockId));

      const logEntry: CorrectionLogEntry = {
        id: `corr-${Date.now()}`,
        entryId: target.id,
        date: target.date,
        scope: target.scope,
        oldWaterLiters: target.waterLiters,
        newWaterLiters,
        oldElectricityKwh: target.electricityKwh,
        newElectricityKwh,
        reason: reason.trim() || 'Usage reading corrected',
        correctedAt: new Date().toISOString(),
      };

      const nextState: GreenBlockState = {
        ...prev,
        usageEntries: prev.usageEntries.map((e) =>
          e.id === entryId
            ? {
                ...e,
                waterLiters: newWaterLiters,
                electricityKwh: newElectricityKwh,
                corrected: true,
              }
            : e
        ),
        correctionLogs: [logEntry, ...prev.correctionLogs],
        activities: [
          makeActivity(
            `Corrected ${target.date} (${target.scope}): ${target.waterLiters}L/${target.electricityKwh}kWh → ${newWaterLiters}L/${newElectricityKwh}kWh`,
            'correction'
          ),
          ...prev.activities,
        ].slice(0, 30),
      };

      const residentsAfter = getSortedResidents(nextState);
      const blocksAfter = getSortedBlocks(nextState);
      const userAfter = residentsAfter.find((r) => r.id === targetResidentId);
      const blockAfter = blocksAfter.find((b) => b.id === (target.blockId ?? userAfter?.blockId));

      const summary: CorrectionSummary = {
        log: logEntry,
        pointsBefore: userBefore?.totalPoints ?? 0,
        pointsAfter: userAfter?.totalPoints ?? 0,
        rankBefore: userBefore?.rank ?? 1,
        rankAfter: userAfter?.rank ?? 1,
        blockRankBefore: blockBefore?.rank ?? 1,
        blockRankAfter: blockAfter?.rank ?? 1,
      };

      setLastCorrectionSummary(summary);
      const diff = summary.pointsAfter - summary.pointsBefore;
      setLastNotice(
        `Record corrected (${diff >= 0 ? `+${diff}` : diff} pts). Totals, rank, and Eco Score recalculated.`
      );

      return nextState;
    });
  };

  /** Calls the exact same correctUsageEntry() function on the planted wrong sample record. */
  const applyDemoCorrection = () => {
    correctUsageEntry(
      PLANTED_TYPO_ENTRY_ID,
      290,
      22.5,
      'Demo correction: fixed meter typo (missing leading digit on evening reading)'
    );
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
    setState((prev) => {
      const existing = prev.joinedChallengesByResident[prev.activeResidentId] ?? [];
      if (existing.includes(challengeId)) return prev;
      return {
        ...prev,
        joinedChallengesByResident: {
          ...prev.joinedChallengesByResident,
          [prev.activeResidentId]: [...existing, challengeId],
        },
      };
    });
    setLastNotice('Joined challenge! Progress updates automatically from your records.');
  };

  const completeChallengeStep = (challengeId: string) => {
    setState((prev) => {
      const joined = prev.joinedChallengesByResident[prev.activeResidentId] ?? [];
      const nextJoined = joined.includes(challengeId)
        ? joined
        : [...joined, challengeId];

      const currentDerived = deriveChallengesForResident(
        { ...prev, joinedChallengesByResident: { ...prev.joinedChallengesByResident, [prev.activeResidentId]: nextJoined } },
        prev.activeResidentId
      ).find((c) => c.id === challengeId);

      if (!currentDerived || currentDerived.completed) return prev;

      const pointsBefore = deriveResidentPoints(prev, prev.activeResidentId);
      const nextState: GreenBlockState = {
        ...prev,
        joinedChallengesByResident: {
          ...prev.joinedChallengesByResident,
          [prev.activeResidentId]: nextJoined,
        },
        manualChallengeActions: [
          ...prev.manualChallengeActions,
          {
            id: `ca-${Date.now()}`,
            challengeId,
            residentId: prev.activeResidentId,
            createdAt: new Date().toISOString(),
          },
        ],
        activities: [
          makeActivity(`Logged step on "${currentDerived.title}"`, 'challenge'),
          ...prev.activities,
        ].slice(0, 30),
      };

      const pointsAfter = deriveResidentPoints(nextState, prev.activeResidentId);
      const delta = pointsAfter - pointsBefore;
      setLastNotice(
        delta > 0
          ? `+${delta} pts! Completed "${currentDerived.title}".`
          : `Progress logged on "${currentDerived.title}".`
      );

      return nextState;
    });
  };

  const resetDemo = () => {
    const fresh = resetGreenBlockStorage();
    setState(fresh);
    setStorageError(null);
    setLastCorrectionSummary(null);
    setLastNotice('Demo data reset (planted wrong usage record restored).');
  };

  const value = useMemo<GreenBlockContextValue>(
    () => ({
      state,
      activePoints: deriveResidentPoints(state, state.activeResidentId),
      activeChallenges: deriveChallengesForResident(state, state.activeResidentId),
      ecoScore: calculateEcoScore(state),
      controlMetrics: deriveControlMetrics(state),
      rankedBlocks: getSortedBlocks(state),
      rankedResidents: getSortedResidents(state),
      communityProgress: getCommunityProgress(state),
      storageError,
      lastNotice,
      lastCorrectionSummary,
      dismissStorageError: () => setStorageError(null),
      dismissNotice: () => setLastNotice(null),
      clearCorrectionSummary: () => setLastCorrectionSummary(null),
      setRole,
      addReport,
      updateReportStatus,
      addUsageLog,
      correctUsageEntry,
      applyDemoCorrection,
      updateTarget,
      joinChallenge,
      completeChallengeStep,
      resetDemo,
    }),
    [state, storageError, lastNotice, lastCorrectionSummary]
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
