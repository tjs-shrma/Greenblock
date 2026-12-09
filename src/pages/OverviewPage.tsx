/*
 * Overview Page (/app) — Step 2 summary view showing derived store numbers across all 4 modules.
 */
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { getLatestUsageSummary } from '@/lib/rules';

export function OverviewPage() {
  const { state, ecoScore, activePoints, communityProgress, controlMetrics } = useGreenBlockStore();
  const latestHousehold = getLatestUsageSummary(
    state.usageEntries,
    'household',
    'daily',
    state.activeResidentId
  );
  const openReports = state.reports.filter((r) => r.status !== 'Completed').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Neighborhood Overview</h1>
        <p className="text-sm text-muted-foreground">
          Mode: <strong className="capitalize">{state.role}</strong> · Derived Points:{' '}
          <strong>{activePoints} pts</strong> · All totals recalculate live from records.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Waste Reports</CardTitle>
            <CardDescription>{state.reports.length} total reports</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-2xl font-bold">{openReports} open</p>
            <Link to="/app/waste">
              <Button size="sm" variant="outline">Open Waste Map</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Water &amp; Electricity</CardTitle>
            <CardDescription>Latest daily household log</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-2xl font-bold">
              {latestHousehold.water} L · {latestHousehold.electricity} kWh
            </p>
            <Link to="/app/tracker">
              <Button size="sm" variant="outline">Open Tracker</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Challenges &amp; Eco Score</CardTitle>
            <CardDescription>{state.challenges.length} active challenges</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-2xl font-bold">
              {ecoScore}/100 ({communityProgress.percent}% goal)
            </p>
            <Link to="/app/community">
              <Button size="sm" variant="outline">Open Challenges</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Control System</CardTitle>
            <CardDescription>Latveria Resource Stability</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-2xl font-bold">{controlMetrics.overallLevel}</p>
            <Link to="/app/control">
              <Button size="sm" variant="outline">Open Control Room</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
