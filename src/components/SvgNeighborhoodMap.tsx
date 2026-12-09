/*
 * Interactive illustrated SVG neighborhood map.
 * Users click any block or street to drop a pin; existing reports render with
 * Red (Pending), Yellow (Assigned), or Green (Completed) status pins.
 */
import React from 'react';
import { motion } from 'motion/react';
import { MapPin } from 'lucide-react';
import { WasteReport } from '@/data/types';
import { PIN_COLOR_BY_STATUS } from '@/lib/rules';

export interface DraftPin {
  x: number;
  y: number;
  blockId: string;
  suggestedLocation: string;
}

interface SvgNeighborhoodMapProps {
  reports: WasteReport[];
  selectedReportId: string | null;
  draftPin: DraftPin | null;
  onSelectReport: (reportId: string) => void;
  onDropPin: (pin: DraftPin) => void;
}

function inferZone(x: number, y: number): { blockId: string; suggestedLocation: string } {
  const inPark = x >= 38 && x <= 62 && y >= 38 && y <= 62;
  if (inPark) {
    return { blockId: 'block-a', suggestedLocation: 'Central Pocket Park' };
  }
  if (x < 50 && y < 50) {
    return { blockId: 'block-a', suggestedLocation: 'Block A · Maple Court' };
  }
  if (x >= 50 && y < 50) {
    return { blockId: 'block-b', suggestedLocation: 'Block B · Oak Terrace' };
  }
  if (x < 50 && y >= 50) {
    return { blockId: 'block-c', suggestedLocation: 'Block C · Cedar Lane' };
  }
  return { blockId: 'block-d', suggestedLocation: 'Block D · Pine Plaza' };
}

export function SvgNeighborhoodMap({
  reports,
  selectedReportId,
  draftPin,
  onSelectReport,
  onDropPin,
}: SvgNeighborhoodMapProps) {
  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(6, Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    const zone = inferZone(x, y);
    onDropPin({ x, y, ...zone });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          Click anywhere on the neighborhood map to drop a new waste pin
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {Object.entries(PIN_COLOR_BY_STATUS).map(([status, info]) => (
            <span key={status} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: info.hex }}
              />
              {status}
            </span>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border bg-secondary/40">
        <svg
          viewBox="0 0 100 72"
          onClick={handleMapClick}
          className="block h-auto w-full cursor-crosshair select-none"
          role="img"
          aria-label="Interactive neighborhood waste map"
        >
          {/* Base Grass & Ground */}
          <rect x="0" y="0" width="100" height="72" fill="#ECF5E8" />

          {/* Main Roads */}
          <rect x="47" y="0" width="6" height="72" fill="#D4DFD1" />
          <rect x="0" y="33" width="100" height="6" fill="#D4DFD1" />
          <line x1="50" y1="0" x2="50" y2="72" stroke="#FFFFFF" strokeWidth="0.4" strokeDasharray="2 2" />
          <line x1="0" y1="36" x2="100" y2="36" stroke="#FFFFFF" strokeWidth="0.4" strokeDasharray="2 2" />

          {/* Block A: Maple Court (Top Left) */}
          <rect x="5" y="4" width="38" height="26" rx="2.5" fill="#FFFFFF" stroke="#BBD2B8" strokeWidth="0.6" />
          <rect x="9" y="8" width="13" height="9" rx="1" fill="#0B3D2E" fillOpacity="0.12" />
          <rect x="25" y="8" width="14" height="9" rx="1" fill="#0B3D2E" fillOpacity="0.12" />
          <text x="7.5" y="25.5" fontSize="2.8" fontWeight="700" fill="#0B3D2E">
            Block A · Maple Court
          </text>

          {/* Block B: Oak Terrace (Top Right) */}
          <rect x="57" y="4" width="38" height="26" rx="2.5" fill="#FFFFFF" stroke="#BBD2B8" strokeWidth="0.6" />
          <rect x="61" y="8" width="14" height="9" rx="1" fill="#06B6D4" fillOpacity="0.15" />
          <rect x="78" y="8" width="13" height="9" rx="1" fill="#06B6D4" fillOpacity="0.15" />
          <text x="59.5" y="25.5" fontSize="2.8" fontWeight="700" fill="#0B3D2E">
            Block B · Oak Terrace
          </text>

          {/* Block C: Cedar Lane (Bottom Left) */}
          <rect x="5" y="42" width="38" height="26" rx="2.5" fill="#FFFFFF" stroke="#BBD2B8" strokeWidth="0.6" />
          <rect x="9" y="46" width="14" height="9" rx="1" fill="#0B3D2E" fillOpacity="0.12" />
          <rect x="26" y="46" width="13" height="9" rx="1" fill="#0B3D2E" fillOpacity="0.12" />
          <text x="7.5" y="63.5" fontSize="2.8" fontWeight="700" fill="#0B3D2E">
            Block C · Cedar Lane
          </text>

          {/* Block D: Pine Plaza (Bottom Right) */}
          <rect x="57" y="42" width="38" height="26" rx="2.5" fill="#FFFFFF" stroke="#BBD2B8" strokeWidth="0.6" />
          <rect x="61" y="46" width="14" height="9" rx="1" fill="#06B6D4" fillOpacity="0.15" />
          <rect x="78" y="46" width="13" height="9" rx="1" fill="#06B6D4" fillOpacity="0.15" />
          <text x="59.5" y="63.5" fontSize="2.8" fontWeight="700" fill="#0B3D2E">
            Block D · Pine Plaza
          </text>

          {/* Central Pocket Park */}
          <circle cx="50" cy="36" r="8.5" fill="#B6FF3B" fillOpacity="0.35" stroke="#0B3D2E" strokeWidth="0.5" />
          <text x="50" y="36.8" textAnchor="middle" fontSize="2.2" fontWeight="600" fill="#0B3D2E">
            Central Park
          </text>

          {/* Draft New Pin Preview */}
          {draftPin && (
            <g transform={`translate(${draftPin.x}, ${draftPin.y * 0.72})`}>
              <circle r="3.4" fill="#06B6D4" fillOpacity="0.28" />
              <circle r="1.9" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="0.6" />
            </g>
          )}

          {/* Existing Report Pins (Red = Pending, Yellow = Assigned, Green = Completed) */}
          {reports.map((report) => {
            const color = PIN_COLOR_BY_STATUS[report.status].hex;
            const isSelected = report.id === selectedReportId;
            const cy = report.y * 0.72;

            return (
              <g
                key={report.id}
                transform={`translate(${report.x}, ${cy})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectReport(report.id);
                }}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle r="4.2" fill="none" stroke="#0B3D2E" strokeWidth="0.7" />
                )}
                <motion.circle
                  initial={{ scale: 0.7 }}
                  animate={{ scale: isSelected ? 1.25 : 1 }}
                  r="2.2"
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth="0.6"
                />
                <title>
                  {report.title} ({report.status})
                </title>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
