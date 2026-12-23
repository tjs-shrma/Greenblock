/*
 * Shared Top Bar and layout wrapper for all /app routes.
 * Displays navigation (including /app/control), Resident/Staff mode switch,
 * derived Eco Score, derived Points badge, and Reset button.
 */
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle, Leaf, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/30 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-lg shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-primary transition-transform hover:scale-105">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-accent shadow-md">
                <Leaf className="h-4 w-4" />
              </span>
              <span className="text-lg tracking-tight">GreenBlock</span>
            </Link>

            <nav className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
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
        <AnimatePresence mode="wait">
          {storageError && (
            <motion.div
              key="storageError"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center justify-between rounded-xl border border-destructive bg-destructive/10 px-4 py-2.5 text-sm text-destructive shadow-sm"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {storageError}
              </span>
              <button type="button" onClick={dismissStorageError} className="underline cursor-pointer">
                Dismiss
              </button>
            </motion.div>
          )}

          {lastNotice && (
            <motion.div
              key="lastNotice"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center justify-between rounded-xl border border-border bg-secondary px-4 py-2 text-sm text-foreground shadow-sm"
            >
              <span>{lastNotice}</span>
              <button type="button" onClick={dismissNotice} className="text-xs underline cursor-pointer">
                Close
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
