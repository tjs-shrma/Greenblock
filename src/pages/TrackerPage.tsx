/*
 * Water & Electricity Tracker Page (/app/tracker) — Step 3 placeholder (Recharts, sliders & corrections next).
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function TrackerPage() {
  const { state } = useGreenBlockStore();
  const householdCount = state.usageEntries.filter(
    (e) => e.scope === 'household' && e.residentId === state.activeResidentId
  ).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Water &amp; Electricity Tracker (Built in Step 3)</CardTitle>
        <CardDescription>
          {householdCount} household days + 30 building days loaded. Corrections &amp; Recharts will be added in Step 3.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Daily household goals: {state.targets.household.dailyWaterLiters} L water,{' '}
        {state.targets.household.dailyElectricityKwh} kWh electricity.
      </CardContent>
    </Card>
  );
}
