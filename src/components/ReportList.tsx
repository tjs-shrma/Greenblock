/*
 * Displays waste reports with status filters, photo preview, and Staff workflow buttons
 * (Pending -> Assigned -> Completed) when global mode is set to "staff".
 */
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { CheckCircle2, ImagePlus, Truck, X } from 'lucide-react';
import { ReportStatus, WasteReport } from '@/data/types';
import { PIN_COLOR_BY_STATUS } from '@/lib/rules';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { compressImageToDataUrl } from '@/lib/image';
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
  const [completingReportId, setCompletingReportId] = useState<string | null>(null);
  const [proofPhoto, setProofPhoto] = useState<string | undefined>(undefined);
  const [compressing, setCompressing] = useState(false);

  const visibleReports =
    filter === 'All' ? reports : reports.filter((r) => r.status === filter);

  const handleProofPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file, 800, 0.78);
      setProofPhoto(compressed);
    } catch {
      // ignore
    } finally {
      setCompressing(false);
    }
  };

  const handleCompleteWithProof = (reportId: string) => {
    updateReportStatus(reportId, 'Completed');
    setCompletingReportId(null);
    setProofPhoto(undefined);
  };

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
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-all ${
                  filter === f
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <AnimatePresence mode="wait">
          {visibleReports.map((report) => {
            const statusColor = PIN_COLOR_BY_STATUS[report.status].hex;
            const isSelected = report.id === selectedReportId;

            return (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                onClick={() => onSelectReport(report.id)}
                className={`rounded-xl border p-3.5 transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-primary bg-secondary/50 shadow-sm'
                    : 'border-border bg-card hover:bg-muted/40 hover:border-primary/30 hover:-translate-y-1'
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
                        className="overflow-hidden rounded-md border border-border cursor-pointer transition-transform hover:scale-105"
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
                    <span className="text-xs font-medium text-muted-foreground">Status Actions:</span>
                    {report.status === 'Pending' && (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateReportStatus(report.id, 'Assigned')}
                        className="hover:scale-[1.02] transition-transform"
                      >
                        <Truck className="h-3 w-3" />
                        Assign to me
                      </Button>
                    )}
                    {report.status === 'Assigned' && (
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => setCompletingReportId(report.id)}
                        className="hover:scale-[1.02] transition-transform"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark as Completed
                      </Button>
                    )}
                    {report.status === 'Completed' && (
                       <Badge variant="outline" className="text-green-600 border-green-600">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Completed
                       </Badge>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {completingReportId && (
          <div
            onClick={() => { setCompletingReportId(null); setProofPhoto(undefined); }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md space-y-3 rounded-xl bg-card p-4 shadow-xl animate-in fade-in zoom-in duration-200"
            >
              <h3 className="text-sm font-semibold text-foreground">Attach proof photo (optional)</h3>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted/50 px-3 py-2 text-xs font-medium hover:bg-muted">
                <ImagePlus className="h-4 w-4 text-primary" />
                {compressing ? 'Compressing...' : 'Upload Proof Photo'}
                <input type="file" accept="image/*" onChange={handleProofPhoto} className="hidden" />
              </label>
              {proofPhoto && (
                <div className="relative inline-block">
                  <img src={proofPhoto} alt="Proof preview" className="h-20 w-28 rounded-lg border border-border object-cover" />
                  <button
                    type="button"
                    onClick={() => setProofPhoto(undefined)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-primary p-0.5 text-primary-foreground cursor-pointer"
                    aria-label="Remove proof photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => { setCompletingReportId(null); setProofPhoto(undefined); }}>
                  Cancel
                </Button>
                <Button size="sm" variant="accent" onClick={() => handleCompleteWithProof(completingReportId)}>
                  <CheckCircle2 className="h-3 w-3" />
                  Complete
                </Button>
              </div>
            </div>
          </div>
        )}

        {previewUrl && (
          <div
            onClick={() => setPreviewUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="max-w-lg space-y-2 rounded-xl bg-card p-3 shadow-xl animate-in fade-in zoom-in duration-200">
              <img src={previewUrl} alt="Waste report attachment" className="max-h-[70vh] rounded-lg" />
              <p className="text-center text-xs text-muted-foreground">Click anywhere to close</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
