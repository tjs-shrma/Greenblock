/*
 * Pre-seeded realistic sample records for GreenBlock:
 * - 30 days of Household & Building usage (including 1 deliberately wrong planted record)
 * - 10 sample waste reports across Pending, Assigned, and Completed
 * - 3 active challenges, 4 blocks, and 6 residents with raw records (zero stored point totals)
 */

import {
  BlockInfo,
  ChallengeActionRecord,
  ChallengeDefinition,
  GreenBlockState,
  ResidentProfile,
  TargetsByScope,
  UsageEntry,
  WasteReport,
} from './types';

/** ID of the deliberately wrong sample usage entry used for the 1-click Demo correction. */
export const PLANTED_TYPO_ENTRY_ID = 'usage-hh-planted-typo';

function isoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

/**
 * Builds 30 days of Household (for active resident Maya) + 30 days of Building usage,
 * plus sample household target-beating days for other residents so rankings are 100% derived.
 */
function buildSampleUsageEntries(): UsageEntry[] {
  const entries: UsageEntry[] = [];

  // Maya's 30-day household log: 4 natural target-beating days + 1 planted wrong entry (day -2)
  // so before correction she has 5 days beating daily goal (completing her 5-day challenge)
  // and her recent 7-day average stays under target (Stable) until the typo is fixed.
  const naturalBeatDaysAgo = new Set([1, 4, 11, 18]);

  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const date = isoDaysAgo(daysAgo);
    const wave = Math.sin((29 - daysAgo) * 0.55);

    // Building-wide usage (30 days)
    const buildingWater = Math.round(2520 + wave * 240);
    const buildingPower = Number((188 + wave * 22).toFixed(1));
    entries.push({
      id: `usage-bld-${date}`,
      date,
      scope: 'building',
      blockId: 'block-a',
      waterLiters: buildingWater,
      electricityKwh: buildingPower,
    });

    // Planted wrong record 2 days ago: looks way below target (95L / 6.8 kWh) due to meter typo
    if (daysAgo === 2) {
      entries.push({
        id: PLANTED_TYPO_ENTRY_ID,
        date,
        scope: 'household',
        residentId: 'res-1',
        blockId: 'block-a',
        waterLiters: 95,
        electricityKwh: 6.8,
        corrected: false,
      });
      continue;
    }

    const isBeatDay = naturalBeatDaysAgo.has(daysAgo);
    const householdWater = isBeatDay
      ? Math.round(145 + (daysAgo % 3) * 3)
      : Math.round(176 + Math.abs(wave) * 14);
    const householdPower = isBeatDay
      ? Number((10.8 + (daysAgo % 3) * 0.3).toFixed(1))
      : Number((13.3 + Math.abs(wave) * 1.1).toFixed(1));

    entries.push({
      id: `usage-hh-${date}`,
      date,
      scope: 'household',
      residentId: 'res-1',
      blockId: 'block-a',
      waterLiters: householdWater,
      electricityKwh: householdPower,
    });
  }

  // Sample household target-beating records for neighbors so all leaderboard points are derived
  const neighborBeatCounts: Array<{ residentId: string; blockId: string; days: number }> = [
    { residentId: 'res-2', blockId: 'block-b', days: 4 }, // Arjun: 4 * 30 = 120 (+40 reports +50 chal = 210)
    { residentId: 'res-3', blockId: 'block-a', days: 4 }, // Elena: 4 * 30 = 120 (+40 reports = 160)
    { residentId: 'res-4', blockId: 'block-c', days: 3 }, // Liam: 3 * 30 = 90 (+40 reports = 130)
    { residentId: 'res-5', blockId: 'block-d', days: 3 }, // Sofia: 3 * 30 = 90 (+40 reports = 130)
    { residentId: 'res-6', blockId: 'block-b', days: 5 }, // Priya: 5 * 30 = 150 (+0 reports = 150)
  ];

  for (const item of neighborBeatCounts) {
    for (let i = 0; i < item.days; i++) {
      entries.push({
        id: `usage-nbr-${item.residentId}-${i}`,
        date: isoDaysAgo(20 + i),
        scope: 'household',
        residentId: item.residentId,
        blockId: item.blockId,
        waterLiters: 148,
        electricityKwh: 11.2,
      });
    }
  }

  return entries;
}

export const SAMPLE_BLOCKS: BlockInfo[] = [
  { id: 'block-a', name: 'Block A · Maple Court' },
  { id: 'block-b', name: 'Block B · Oak Terrace' },
  { id: 'block-c', name: 'Block C · Cedar Lane' },
  { id: 'block-d', name: 'Block D · Pine Plaza' },
];

export const SAMPLE_RESIDENTS: ResidentProfile[] = [
  { id: 'res-1', name: 'Maya Patel (You)', blockId: 'block-a', isCurrentUser: true },
  { id: 'res-2', name: 'Arjun Nair', blockId: 'block-b' },
  { id: 'res-3', name: 'Elena Brooks', blockId: 'block-a' },
  { id: 'res-4', name: 'Liam Chen', blockId: 'block-c' },
  { id: 'res-5', name: 'Sofia Alvarez', blockId: 'block-d' },
  { id: 'res-6', name: 'Priya Menon', blockId: 'block-b' },
];

export const SAMPLE_TARGETS: TargetsByScope = {
  household: {
    dailyWaterLiters: 165,
    dailyElectricityKwh: 12.5,
    monthlyWaterLiters: 4800,
    monthlyElectricityKwh: 360,
  },
  building: {
    dailyWaterLiters: 2600,
    dailyElectricityKwh: 195,
    monthlyWaterLiters: 75000,
    monthlyElectricityKwh: 5600,
  },
};

export const SAMPLE_REPORTS: WasteReport[] = [
  {
    id: 'rep-1',
    title: 'Overflowing recycling bin near Maple Gate',
    category: 'Plastic',
    location: 'Maple Court Entrance',
    blockId: 'block-a',
    x: 24,
    y: 28,
    status: 'Pending',
    reportedById: 'res-1',
    reportedBy: 'Maya Patel (You)',
    createdAt: '2026-12-08T09:15:00Z',
    updatedAt: '2026-12-08T09:15:00Z',
  },
  {
    id: 'rep-2',
    title: 'Garden trimmings pile beside walkway',
    category: 'Organic',
    location: 'Oak Terrace South Path',
    blockId: 'block-b',
    x: 68,
    y: 26,
    status: 'Assigned',
    reportedById: 'res-2',
    reportedBy: 'Arjun Nair',
    createdAt: '2026-12-08T10:30:00Z',
    updatedAt: '2026-12-08T14:00:00Z',
  },
  {
    id: 'rep-3',
    title: 'Old microwave and cables near utility shed',
    category: 'E-Waste',
    location: 'Cedar Lane Shed #2',
    blockId: 'block-c',
    x: 28,
    y: 72,
    status: 'Pending',
    reportedById: 'res-4',
    reportedBy: 'Liam Chen',
    createdAt: '2026-12-08T11:45:00Z',
    updatedAt: '2026-12-08T11:45:00Z',
  },
  {
    id: 'rep-4',
    title: 'Loose packaging boxes behind Pine Plaza',
    category: 'General',
    location: 'Pine Plaza Loading Bay',
    blockId: 'block-d',
    x: 74,
    y: 74,
    status: 'Completed',
    reportedById: 'res-5',
    reportedBy: 'Sofia Alvarez',
    createdAt: '2026-12-07T08:20:00Z',
    updatedAt: '2026-12-07T16:10:00Z',
  },
  {
    id: 'rep-5',
    title: 'PET bottles left around park benches',
    category: 'Plastic',
    location: 'Central Pocket Park',
    blockId: 'block-a',
    x: 49,
    y: 48,
    status: 'Assigned',
    reportedById: 'res-3',
    reportedBy: 'Elena Brooks',
    createdAt: '2026-12-08T13:10:00Z',
    updatedAt: '2026-12-08T15:20:00Z',
  },
  {
    id: 'rep-6',
    title: 'Kitchen compost bin lid cracked',
    category: 'Organic',
    location: 'Maple Court Compost Station',
    blockId: 'block-a',
    x: 18,
    y: 40,
    status: 'Completed',
    reportedById: 'res-1',
    reportedBy: 'Maya Patel (You)',
    createdAt: '2026-12-06T12:00:00Z',
    updatedAt: '2026-12-07T09:00:00Z',
  },
  {
    id: 'rep-7',
    title: 'Discarded batteries & chargers',
    category: 'E-Waste',
    location: 'Oak Terrace Lobby Drop',
    blockId: 'block-b',
    x: 78,
    y: 36,
    status: 'Completed',
    reportedById: 'res-2',
    reportedBy: 'Arjun Nair',
    createdAt: '2026-12-06T16:40:00Z',
    updatedAt: '2026-12-07T11:30:00Z',
  },
  {
    id: 'rep-8',
    title: 'Torn trash bags near bus stop',
    category: 'General',
    location: 'Cedar Lane Bus Shelter',
    blockId: 'block-c',
    x: 40,
    y: 82,
    status: 'Pending',
    reportedById: 'res-4',
    reportedBy: 'Liam Chen',
    createdAt: '2026-12-09T07:50:00Z',
    updatedAt: '2026-12-09T07:50:00Z',
  },
  {
    id: 'rep-9',
    title: 'Plastic wrap blown onto hedge',
    category: 'Plastic',
    location: 'Pine Plaza East Fence',
    blockId: 'block-d',
    x: 84,
    y: 62,
    status: 'Assigned',
    reportedById: 'res-5',
    reportedBy: 'Sofia Alvarez',
    createdAt: '2026-12-08T17:15:00Z',
    updatedAt: '2026-12-09T08:10:00Z',
  },
  {
    id: 'rep-10',
    title: 'Fallen fruit & leaf pile blocking drain',
    category: 'Organic',
    location: 'Oak-Maple Corner Drain',
    blockId: 'block-b',
    x: 54,
    y: 22,
    status: 'Completed',
    reportedById: 'res-3',
    reportedBy: 'Elena Brooks',
    createdAt: '2026-12-05T14:00:00Z',
    updatedAt: '2026-12-06T10:15:00Z',
  },
];

export const SAMPLE_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'chal-plastic',
    title: 'Plastic Watch & Clean Block',
    description: 'Spot and report Plastic waste issues so collection crews can clear them fast.',
    ruleDescription: 'Counts only your Plastic waste reports (2 Plastic reports = +50 pts).',
    category: 'Plastic',
    target: 2,
    unitLabel: 'plastic reports',
    rewardPoints: 50,
    autoTrigger: 'report_waste',
    autoTriggerCategory: 'Plastic',
  },
  {
    id: 'chal-water',
    title: 'Beat Daily Water & Power Goal (5 Days)',
    description: 'Keep household water and electricity under daily saving goals for 5 days.',
    ruleDescription: 'Counts days where BOTH your household water and electricity are at or under daily goals (5 days = +50 pts).',
    category: 'Water',
    target: 5,
    unitLabel: 'days under goal',
    rewardPoints: 50,
    autoTrigger: 'beat_target',
  },
  {
    id: 'chal-power',
    title: 'Zero-Peak Power Evening',
    description: 'Shift heavy appliances off peak hours and log 4 low-peak evenings.',
    ruleDescription: 'Counts each low-peak evening check-in you log on this challenge (4 evenings = +50 pts).',
    category: 'Electricity',
    target: 4,
    unitLabel: 'evenings',
    rewardPoints: 50,
  },
];

const SAMPLE_MANUAL_ACTIONS: ChallengeActionRecord[] = [
  // Arjun completed Zero-Peak Power Evening (4/4) -> +50 pts
  { id: 'ca-1', challengeId: 'chal-power', residentId: 'res-2', createdAt: '2026-12-05T19:00:00Z' },
  { id: 'ca-2', challengeId: 'chal-power', residentId: 'res-2', createdAt: '2026-12-06T19:00:00Z' },
  { id: 'ca-3', challengeId: 'chal-power', residentId: 'res-2', createdAt: '2026-12-07T19:00:00Z' },
  { id: 'ca-4', challengeId: 'chal-power', residentId: 'res-2', createdAt: '2026-12-08T19:00:00Z' },
  // Maya logged 1 manual evening so far (1/4)
  { id: 'ca-5', challengeId: 'chal-power', residentId: 'res-1', createdAt: '2026-12-07T20:00:00Z' },
];

export function createInitialState(): GreenBlockState {
  return {
    role: 'resident',
    activeResidentId: 'res-1',
    reports: SAMPLE_REPORTS,
    usageEntries: buildSampleUsageEntries(),
    correctionLogs: [],
    targets: SAMPLE_TARGETS,
    challenges: SAMPLE_CHALLENGES,
    joinedChallengesByResident: {
      'res-1': ['chal-plastic', 'chal-water'],
      'res-2': ['chal-power', 'chal-water'],
      'res-3': ['chal-plastic'],
      'res-4': ['chal-plastic'],
      'res-5': ['chal-water'],
      'res-6': ['chal-water'],
    },
    manualChallengeActions: SAMPLE_MANUAL_ACTIONS,
    blocks: SAMPLE_BLOCKS,
    residents: SAMPLE_RESIDENTS,
    activities: [
      {
        id: 'act-init',
        message: 'Sample records loaded (30 days usage + 1 planted meter typo, 10 reports, 3 challenges).',
        source: 'challenge',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}
