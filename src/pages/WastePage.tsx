/*
 * Waste Reporting & Map Page (/app/waste) — Step 1 placeholder (interactive map built in Step 2).
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function WastePage() {
  const { state } = useGreenBlockStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Waste Map &amp; Reports (Step 2 UI Placeholder)</CardTitle>
        <CardDescription>
          {state.reports.length} reports loaded in store · Mode: {state.role}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {state.reports.slice(0, 6).map((r) => (
          <Badge key={r.id} variant="outline">
            {r.category} · {r.status}
          </Badge>
        ))}
      </CardContent>
    </Card>
  );
}
