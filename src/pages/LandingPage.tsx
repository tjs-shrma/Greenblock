/*
 * Simple placeholder Landing Page at "/".
 * Will be replaced later with the custom v0 design.
 */
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center text-foreground">
      <div className="max-w-xl space-y-6 rounded-2xl border border-border bg-card p-10 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-accent">
          <Leaf className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Landing Page Placeholder (v0 UI will drop in here)
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-primary">
            GreenBlock Neighborhood Hub
          </h1>
          <p className="text-sm text-muted-foreground">
            Report waste issues on an interactive map, track water &amp; electricity goals,
            and earn neighborhood eco-points together.
          </p>
        </div>
        <Link to="/app" className="inline-block">
          <Button size="lg" variant="accent">
            Launch App
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
