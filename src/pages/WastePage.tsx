/*
 * Waste Reporting & Collection Tracking page (/app/waste).
 * Combines the clickable SVG map, report submission form, and staff status queue.
 */
import { useState } from 'react';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { DraftPin, SvgNeighborhoodMap } from '@/components/SvgNeighborhoodMap';
import { ReportForm } from '@/components/ReportForm';
import { ReportList } from '@/components/ReportList';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function WastePage() {
  const { state } = useGreenBlockStore();
  const isStaff = state.role === 'staff';
  const visibleReports = isStaff
    ? state.reports
    : state.reports.filter((r) => r.reportedById === state.activeResidentId);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    visibleReports[0]?.id ?? null
  );
  const [draftPin, setDraftPin] = useState<DraftPin | null>(null);

  const pendingCount = visibleReports.filter((r) => r.status === 'Pending').length;
  const assignedCount = visibleReports.filter((r) => r.status === 'Assigned').length;
  const completedCount = visibleReports.filter((r) => r.status === 'Completed').length;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary tracking-tight">Waste Reporting &amp; Collection Map</h1>
          <p className="text-sm text-muted-foreground">
            Click on any block to pin a waste issue, or switch to Staff mode to move tickets through Pending → Assigned → Completed.
          </p>
        </div>
        <div className="flex gap-3 text-xs font-medium">
          <span className="rounded-lg border border-border bg-card px-3 py-1.5">
            Pending: <strong>{pendingCount}</strong>
          </span>
          <span className="rounded-lg border border-border bg-card px-3 py-1.5">
            Assigned: <strong>{assignedCount}</strong>
          </span>
          <span className="rounded-lg border border-border bg-card px-3 py-1.5">
            Completed: <strong>{completedCount}</strong>
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Interactive Neighborhood Map</CardTitle>
              </CardHeader>
              <CardContent>
                <SvgNeighborhoodMap
                  reports={visibleReports}
                  selectedReportId={selectedReportId}
                  draftPin={draftPin}
                  onSelectReport={setSelectedReportId}
                  onDropPin={isStaff ? undefined : setDraftPin}
                />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ReportList
              reports={state.reports}
              selectedReportId={selectedReportId}
              onSelectReport={setSelectedReportId}
            />
          </motion.div>
        </div>

        <div className="lg:col-span-5">
          {isStaff ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Worker Queue</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Select a report on the map to view its description and photo, then mark it as completed with proof.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ReportForm draftPin={draftPin} onClearPin={() => setDraftPin(null)} />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
