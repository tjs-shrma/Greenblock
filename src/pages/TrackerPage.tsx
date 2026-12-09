/*
 * Water & Electricity Tracker Page (/app/tracker) — Step 1 placeholder (Recharts + slider built in Step 3).
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function TrackerPage() {
  const { state } = useGreenBlockStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Water &amp; Electricity Tracker (Step 3 UI Placeholder)</CardTitle>
        <CardDescription>
          {state.usageEntries.length} sample entries loaded (30 days household + 30 days building).
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Daily household goals: {state.targets.household.dailyWaterLiters} L water,{' '}
        {state.targets.household.dailyElectricityKwh} kWh electricity.
      </CardContent>
    </Card>
  );
}
