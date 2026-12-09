/*
 * Challenges & Leaderboard Page (/app/community) — Step 1 placeholder (full UI built in Step 4).
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function CommunityPage() {
  const { state, rankedBlocks } = useGreenBlockStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Challenges &amp; Leaderboard (Step 4 UI Placeholder)</CardTitle>
        <CardDescription>
          {state.challenges.length} challenges and {rankedBlocks.length} blocks loaded.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1 text-sm text-muted-foreground">
        {rankedBlocks.map((b, i) => (
          <div key={b.id}>
            #{i + 1} {b.name} — {b.totalPoints} pts
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
