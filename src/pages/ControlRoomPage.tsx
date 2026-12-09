/*
 * Latveria Resource Control System (/app/control) — Built in Step 5.
 * Placeholder displaying live derived stability metrics until Step 5 builds the dark control-room UI.
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function ControlRoomPage() {
  const { controlMetrics } = useGreenBlockStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Latveria Resource Control System (Built in Step 5)</CardTitle>
        <CardDescription>
          Live derived status: {controlMetrics.overallLevel} · Water Stability{' '}
          {controlMetrics.waterStability}% · Energy Stability {controlMetrics.energyStability}%
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        The dark glowing control-room gauges, warning banners, plain-words rule box, and Demo
        correction trigger will be built in Step 5.
      </CardContent>
    </Card>
  );
}
