/*
 * Challenges & Leaderboard Page (/app/community) — Built in Step 4.
 * Reads live derived challenges and fair tie-handled rankings from store.
 */
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';

export function CommunityPage() {
  const { activeChallenges, rankedBlocks, rankedResidents } = useGreenBlockStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Challenges &amp; Leaderboard (Built in Step 4)</CardTitle>
        <CardDescription>
          {activeChallenges.length} derived challenges · {rankedBlocks.length} blocks ·{' '}
          {rankedResidents.length} residents.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        {rankedResidents.map((r) => (
          <div key={r.id}>
            #{r.rank} {r.name} — {r.totalPoints} pts
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
