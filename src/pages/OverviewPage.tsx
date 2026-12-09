/*
 * Overview Page (/app) — Step 1 placeholder verifying store & localStorage metrics.
 */
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { getLatestUsageSummary } from '@/lib/rules';

export function OverviewPage() {
  const { state, ecoScore, communityProgress } = useGreenBlockStore();
  const latestHousehold = getLatestUsageSummary(state.usageEntries, 'household', 'daily');
  const openReports = state.reports.filter((r) => r.status !== 'Completed').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Neighborhood Overview</h1>
        <p className="text-sm text-muted-foreground">
          Current mode: <strong className="capitalize">{state.role}</strong> · All data is saved in browser localStorage.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Waste Reports</CardTitle>
            <CardDescription>{state.reports.length} total sample &amp; live reports</CardDescription>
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
            <CardDescription>30 days loaded ({state.usageEntries.length} records)</CardDescription>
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
            <CardDescription>{state.challenges.length} active neighborhood challenges</CardDescription>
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
      </div>
    </div>
  );
}
