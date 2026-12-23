/*
 * Shared Top Bar and layout wrapper for all /app routes.
 * Displays navigation (including /app/control), Resident/Staff mode switch,
 * derived Eco Score, derived Points badge, and Reset button.
 */
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AlertTriangle, Leaf, RotateCcw } from 'lucide-react';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const RESIDENT_NAV = [
  { to: '/app', label: 'Overview', end: true },
  { to: '/app/waste', label: 'Waste Map', end: false },
  { to: '/app/tracker', label: 'Water & Power', end: false },
  { to: '/app/community', label: 'Challenges', end: false },
];

const WORKER_NAV = [
  { to: '/app/waste', label: 'Waste Map', end: false },
  { to: '/app/tracker', label: 'Correct Readings', end: false },
  { to: '/app/control', label: 'Control System', end: false },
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
    resetDemo,
  } = useGreenBlockStore();

  const isStaff = state.role === 'staff';
  const navItems = isStaff ? WORKER_NAV : RESIDENT_NAV;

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
              {navItems.map((item) => (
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
            {!isStaff && (
              <Badge variant="secondary" title="Derived from your records">
                {activePoints} pts
              </Badge>
            )}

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
