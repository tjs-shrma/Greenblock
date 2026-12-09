/*
 * Displays waste reports with status filters, photo preview, and Staff workflow buttons
 * (Pending -> Assigned -> Completed) when global mode is set to "staff".
 */
import { useState } from 'react';
import { CheckCircle2, Clock, Truck } from 'lucide-react';
import { ReportStatus, WasteReport } from '@/data/types';
import { PIN_COLOR_BY_STATUS } from '@/lib/rules';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ReportListProps {
  reports: WasteReport[];
  selectedReportId: string | null;
  onSelectReport: (reportId: string) => void;
}

const FILTERS: Array<'All' | ReportStatus> = ['All', 'Pending', 'Assigned', 'Completed'];

export function ReportList({ reports, selectedReportId, onSelectReport }: ReportListProps) {
  const { state, updateReportStatus } = useGreenBlockStore();
  const [filter, setFilter] = useState<'All' | ReportStatus>('All');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const visibleReports =
    filter === 'All' ? reports : reports.filter((r) => r.status === filter);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Waste Reports Queue ({visibleReports.length})</CardTitle>
            <CardDescription>
              {state.role === 'staff'
                ? 'Staff Mode active: click status buttons to update requests.'
                : 'Switch to Staff mode in the top bar to assign or complete pickups.'}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {visibleReports.map((report) => {
          const statusColor = PIN_COLOR_BY_STATUS[report.status].hex;
          const isSelected = report.id === selectedReportId;

          return (
            <div
              key={report.id}
              onClick={() => onSelectReport(report.id)}
              className={`rounded-xl border p-3.5 transition-colors cursor-pointer ${
                isSelected ? 'border-primary bg-secondary/50' : 'border-border bg-card hover:bg-muted/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: statusColor }}
                    />
                    <span className="text-sm font-semibold text-foreground">{report.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline">{report.category}</Badge>
                    <span>{report.location}</span>
                    <span>· by {report.reportedBy}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {report.photoDataUrl && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewUrl(report.photoDataUrl ?? null);
                      }}
                      className="overflow-hidden rounded-md border border-border cursor-pointer"
                      title="View full photo"
                    >
                      <img
                        src={report.photoDataUrl}
                        alt={report.title}
                        className="h-10 w-14 object-cover"
                      />
                    </button>
                  )}
                  <Badge variant="secondary">{report.status}</Badge>
                </div>
              </div>

              {state.role === 'staff' && (
                <div
                  className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs font-medium text-muted-foreground">Staff Status:</span>
                  <Button
                    size="sm"
                    variant={report.status === 'Pending' ? 'default' : 'outline'}
                    onClick={() => updateReportStatus(report.id, 'Pending')}
                  >
                    <Clock className="h-3 w-3" />
                    Pending
                  </Button>
                  <Button
                    size="sm"
                    variant={report.status === 'Assigned' ? 'default' : 'outline'}
                    onClick={() => updateReportStatus(report.id, 'Assigned')}
                  >
                    <Truck className="h-3 w-3" />
                    Assigned
                  </Button>
                  <Button
                    size="sm"
                    variant={report.status === 'Completed' ? 'accent' : 'outline'}
                    onClick={() => updateReportStatus(report.id, 'Completed')}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Completed
                  </Button>
                </div>
              )}
            </div>
          );
        })}

        {previewUrl && (
          <div
            onClick={() => setPreviewUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="max-w-lg space-y-2 rounded-xl bg-card p-3">
              <img src={previewUrl} alt="Waste report attachment" className="max-h-[70vh] rounded-lg" />
              <p className="text-center text-xs text-muted-foreground">Click anywhere to close</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
