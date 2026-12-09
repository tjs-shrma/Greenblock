/*
 * Pre-seeded realistic sample data for GreenBlock:
 * - 30 days of Household & Building water and electricity usage
 * - 10 sample waste reports across Pending, Assigned, and Completed
 * - 3 active neighborhood challenges, 4 blocks, and top residents
 */

import {
  BlockInfo,
  Challenge,
  GreenBlockState,
  ResidentProfile,
  TargetsByScope,
  UsageEntry,
  WasteReport,
} from './types';

/** Builds 30 days of realistic Household + Building water (L) and electricity (kWh) usage. */
function buildThirtyDayUsage(): UsageEntry[] {
  const entries: UsageEntry[] = [];
  const today = new Date();

  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    const isoDate = d.toISOString().slice(0, 10);

    // Deterministic gentle wave so charts look realistic and repeatable without random jumps
    const wave = Math.sin((29 - daysAgo) * 0.45);
    const weekendBump = d.getDay() === 0 || d.getDay() === 6 ? 1.12 : 0.96;

    const householdWater = Math.round((155 + wave * 24) * weekendBump);
    const householdPower = Number(((11.5 + wave * 2.1) * weekendBump).toFixed(1));

    const buildingWater = Math.round((2450 + wave * 310) * weekendBump);
    const buildingPower = Number(((185 + wave * 28) * weekendBump).toFixed(1));

    entries.push({
      id: `usage-hh-${isoDate}`,
      date: isoDate,
      scope: 'household',
      waterLiters: householdWater,
      electricityKwh: householdPower,
      targetBonusAwarded: householdWater <= 165 && householdPower <= 12.5,
    });

    entries.push({
      id: `usage-bld-${isoDate}`,
      date: isoDate,
      scope: 'building',
      waterLiters: buildingWater,
      electricityKwh: buildingPower,
      targetBonusAwarded: buildingWater <= 2600 && buildingPower <= 195,
    });
  }

  return entries;
}

export const SAMPLE_BLOCKS: BlockInfo[] = [
  { id: 'block-a', name: 'Block A · Maple Court', basePoints: 420 },
  { id: 'block-b', name: 'Block B · Oak Terrace', basePoints: 380 },
  { id: 'block-c', name: 'Block C · Cedar Lane', basePoints: 345 },
  { id: 'block-d', name: 'Block D · Pine Plaza', basePoints: 290 },
];

export const SAMPLE_RESIDENTS: ResidentProfile[] = [
  { id: 'res-1', name: 'Maya Patel (You)', blockId: 'block-a', basePoints: 180, isCurrentUser: true },
  { id: 'res-2', name: 'Arjun Nair', blockId: 'block-b', basePoints: 210 },
  { id: 'res-3', name: 'Elena Brooks', blockId: 'block-a', basePoints: 165 },
  { id: 'res-4', name: 'Liam Chen', blockId: 'block-c', basePoints: 150 },
  { id: 'res-5', name: 'Sofia Alvarez', blockId: 'block-d', basePoints: 130 },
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
    reportedBy: 'Elena Brooks',
    createdAt: '2026-12-05T14:00:00Z',
    updatedAt: '2026-12-06T10:15:00Z',
  },
];

export const SAMPLE_CHALLENGES: Challenge[] = [
  {
    id: 'chal-plastic',
    title: 'Plastic Watch & Clean Block',
    description: 'Spot and report local waste issues so crews can clear them quickly.',
    category: 'Plastic',
    joined: true,
    completed: false,
    progress: 2,
    target: 3,
    unitLabel: 'reports',
    rewardPoints: 50,
    autoTrigger: 'report_waste',
  },
  {
    id: 'chal-water',
    title: 'Beat Your Daily Water & Power Goal',
    description: 'Log a daily reading that stays under your saving target slider.',
    category: 'Water',
    joined: true,
    completed: false,
    progress: 3,
    target: 5,
    unitLabel: 'days under goal',
    rewardPoints: 50,
    autoTrigger: 'beat_target',
  },
  {
    id: 'chal-power',
    title: 'Zero-Peak Power Evening',
    description: 'Shift heavy appliances off peak hours and record your savings.',
    category: 'Electricity',
    joined: false,
    completed: false,
    progress: 1,
    target: 4,
    unitLabel: 'evenings',
    rewardPoints: 50,
    autoTrigger: 'beat_target',
  },
];

export function createInitialState(): GreenBlockState {
  return {
    role: 'resident',
    activeResidentId: 'res-1',
    points: 180,
    reports: SAMPLE_REPORTS,
    usageEntries: buildThirtyDayUsage(),
    targets: SAMPLE_TARGETS,
    challenges: SAMPLE_CHALLENGES,
    blocks: SAMPLE_BLOCKS,
    residents: SAMPLE_RESIDENTS,
    activities: [
      {
        id: 'act-1',
        message: 'Sample neighborhood data loaded (30 days usage, 10 reports, 3 challenges).',
        pointsDelta: 0,
        source: 'challenge',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}
