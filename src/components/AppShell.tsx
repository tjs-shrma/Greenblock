/*
 * Shared Top Bar and layout wrapper for all /app routes.
 * Displays navigation (including /app/control), Resident/Staff mode switch,
 * derived Eco Score, derived Points badge, and Reset button.
 */
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AlertTriangle, Leaf, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const NAV_ITEMS = [
  { to: '/app', label: 'Overview', end: true },
  { to: '/app/waste', label: 'Waste Map' },
  { to: '/app/tracker', label: 'Water & Power' },
  { to: '/app/community', label: 'Challenges' },
  { to: '/app/control', label: 'Control System' },
];

export function AppShell() {
  const {
    state,
    activePoints,
    ecoScore,
    storageError,
    lastNotice,
    dismissStorageError,
    dismissNotice,
    setRole,
    resetDemo,
  } = useGreenBlockStore();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-primary">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-accent">
                <Leaf className="h-4 w-4" />
              </span>
              <span>GreenBlock</span>
            </Link>

            <nav className="flex flex-wrap items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime" title="Derived Neighborhood Eco Score">
              Eco Score: {ecoScore}/100
            </Badge>
            <Badge variant="secondary" title="Derived from your records">
              {activePoints} pts
            </Badge>

            {/* Global Resident / Staff mode switch (no login needed) */}
            <div className="flex rounded-lg border border-border bg-muted p-0.5">
              <button
                type="button"
                onClick={() => setRole('resident')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  state.role === 'resident'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                Resident
              </button>
              <button
                type="button"
                onClick={() => setRole('staff')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  state.role === 'staff'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Staff
              </button>
            </div>

            <Button variant="outline" size="sm" onClick={resetDemo} title="Reset demo sample data">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        {storageError && (
          <div className="flex items-center justify-between rounded-lg border border-destructive bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {storageError}
            </span>
            <button type="button" onClick={dismissStorageError} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        {lastNotice && (
          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-foreground">
            <span>{lastNotice}</span>
            <button type="button" onClick={dismissNotice} className="text-xs underline cursor-pointer">
              Close
            </button>
          </div>
        )}

        <Outlet />
      </main>
    </div>
  );
}
