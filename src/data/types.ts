/*
 * Shared TypeScript types for all GreenBlock records and derived summaries.
 * Core rule: points, totals, rankings, Eco Score, and stability are NEVER stored here;
 * they are always derived from raw records (reports, usageEntries, manualChallengeLogs).
 */

export type UserRole = 'resident' | 'staff';

export type WasteCategory = 'Plastic' | 'Organic' | 'E-Waste' | 'General';

export type ReportStatus = 'Pending' | 'Assigned' | 'Completed';

export interface WasteReport {
  id: string;
  title: string;
  category: WasteCategory;
  location: string;
  blockId: string;
  /** Pin coordinates on the SVG neighborhood map (0 to 100 percentage). */
  x: number;
  y: number;
  status: ReportStatus;
  photoDataUrl?: string;
  reportedById: string;
  reportedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type UsageScope = 'household' | 'building';
export type UsagePeriod = 'daily' | 'monthly';

export interface UsageEntry {
  id: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  scope: UsageScope;
  /** Which resident logged this entry (used to derive household points). */
  residentId?: string;
  blockId?: string;
  waterLiters: number;
  electricityKwh: number;
  /** True when this entry has been edited/corrected at least once. */
  corrected?: boolean;
}

export interface CorrectionLogEntry {
  id: string;
  entryId: string;
  date: string;
  scope: UsageScope;
  oldWaterLiters: number;
  newWaterLiters: number;
  oldElectricityKwh: number;
  newElectricityKwh: number;
  reason: string;
  correctedAt: string;
}

export interface CorrectionSummary {
  log: CorrectionLogEntry;
  pointsBefore: number;
  pointsAfter: number;
  rankBefore: number;
  rankAfter: number;
  blockRankBefore: number;
  blockRankAfter: number;
}

export interface ScopeTargets {
  dailyWaterLiters: number;
  dailyElectricityKwh: number;
  monthlyWaterLiters: number;
  monthlyElectricityKwh: number;
}

export type TargetsByScope = Record<UsageScope, ScopeTargets>;

export type ChallengeCategory = 'Plastic' | 'Water' | 'Electricity' | 'Community';

export interface ChallengeDefinition {
  id: string;
  title: string;
  description: string;
  /** Plain-English rule shown directly on the challenge card. */
  ruleDescription: string;
  category: ChallengeCategory;
  target: number;
  unitLabel: string;
  rewardPoints: number;
  /** Links raw records (waste reports or days beating daily target) automatically. */
  autoTrigger?: 'report_waste' | 'beat_target';
  /** When autoTrigger is 'report_waste', restricts counting to this specific waste category. */
  autoTriggerCategory?: WasteCategory;
}

export interface ChallengeActionRecord {
  id: string;
  challengeId: string;
  residentId: string;
  createdAt: string;
}

export interface DerivedChallenge extends ChallengeDefinition {
  joined: boolean;
  progress: number;
  completed: boolean;
}

export interface BlockInfo {
  id: string;
  name: string;
}

export interface ResidentProfile {
  id: string;
  name: string;
  blockId: string;
  isCurrentUser?: boolean;
}

export interface ActivityEvent {
  id: string;
  message: string;
  source: 'waste' | 'tracker' | 'challenge' | 'staff' | 'correction';
  createdAt: string;
}

export type SustainabilityLevel = 'Stable' | 'Watch' | 'Critical';

export interface ControlMetrics {
  waterStability: number;
  energyStability: number;
  overallLevel: SustainabilityLevel;
  waterOverTarget: boolean;
  energyOverTarget: boolean;
  recentAvgWater: number;
  recentAvgElectricity: number;
  dailyWaterTarget: number;
  dailyElectricityTarget: number;
  warnings: string[];
}

export interface GreenBlockState {
  role: UserRole;
  activeResidentId: string;
  reports: WasteReport[];
  usageEntries: UsageEntry[];
  correctionLogs: CorrectionLogEntry[];
  targets: TargetsByScope;
  challenges: ChallengeDefinition[];
  /** Challenge IDs joined by each resident (keyed by residentId). */
  joinedChallengesByResident: Record<string, string[]>;
  /** Explicit manual check-in records for challenges. */
  manualChallengeActions: ChallengeActionRecord[];
  blocks: BlockInfo[];
  residents: ResidentProfile[];
  activities: ActivityEvent[];
}
