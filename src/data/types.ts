/*
 * Shared TypeScript types for all GreenBlock features (waste, usage tracker, challenges).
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
  waterLiters: number;
  electricityKwh: number;
  /** Tracks whether the +30 daily target bonus was already awarded for this entry. */
  targetBonusAwarded?: boolean;
}

export interface ScopeTargets {
  dailyWaterLiters: number;
  dailyElectricityKwh: number;
  monthlyWaterLiters: number;
  monthlyElectricityKwh: number;
}

export type TargetsByScope = Record<UsageScope, ScopeTargets>;

export type ChallengeCategory = 'Plastic' | 'Water' | 'Electricity' | 'Community';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  joined: boolean;
  completed: boolean;
  progress: number;
  target: number;
  unitLabel: string;
  rewardPoints: number;
  /** Optional trigger tag so reporting waste or beating usage goals advances it automatically. */
  autoTrigger?: 'report_waste' | 'beat_target';
}

export interface BlockInfo {
  id: string;
  name: string;
  basePoints: number;
}

export interface ResidentProfile {
  id: string;
  name: string;
  blockId: string;
  basePoints: number;
  isCurrentUser?: boolean;
}

export interface ActivityEvent {
  id: string;
  message: string;
  pointsDelta: number;
  source: 'waste' | 'tracker' | 'challenge' | 'staff';
  createdAt: string;
}

export interface GreenBlockState {
  role: UserRole;
  activeResidentId: string;
  points: number;
  reports: WasteReport[];
  usageEntries: UsageEntry[];
  targets: TargetsByScope;
  challenges: Challenge[];
  blocks: BlockInfo[];
  residents: ResidentProfile[];
  activities: ActivityEvent[];
}
