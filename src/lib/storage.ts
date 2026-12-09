/*
 * Reads, writes, and resets raw GreenBlock records in browser localStorage.
 * Catches storage-full (QuotaExceededError) errors safely.
 */

import { createInitialState } from '@/data/sampleData';
import { GreenBlockState } from '@/data/types';

const STORAGE_KEY = 'greenblock_state_v2';

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export function loadGreenBlockState(): GreenBlockState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveGreenBlockState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<GreenBlockState>;
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      reports: Array.isArray(parsed.reports) ? parsed.reports : fallback.reports,
      usageEntries: Array.isArray(parsed.usageEntries) ? parsed.usageEntries : fallback.usageEntries,
      correctionLogs: Array.isArray(parsed.correctionLogs)
        ? parsed.correctionLogs
        : fallback.correctionLogs,
      challenges: Array.isArray(parsed.challenges) ? parsed.challenges : fallback.challenges,
      joinedChallengesByResident:
        parsed.joinedChallengesByResident ?? fallback.joinedChallengesByResident,
      manualChallengeActions: Array.isArray(parsed.manualChallengeActions)
        ? parsed.manualChallengeActions
        : fallback.manualChallengeActions,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : fallback.blocks,
      residents: Array.isArray(parsed.residents) ? parsed.residents : fallback.residents,
      activities: Array.isArray(parsed.activities) ? parsed.activities : fallback.activities,
      targets: parsed.targets ?? fallback.targets,
    };
  } catch {
    return createInitialState();
  }
}

export function saveGreenBlockState(state: GreenBlockState): SaveResult {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const isQuotaError =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');

    return {
      ok: false,
      error: isQuotaError
        ? 'Browser storage is full. Try removing old photos or resetting demo data.'
        : 'Could not save changes to browser storage.',
    };
  }
}

export function resetGreenBlockStorage(): GreenBlockState {
  const fresh = createInitialState();
  saveGreenBlockState(fresh);
  return fresh;
}
