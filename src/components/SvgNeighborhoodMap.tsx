/*
 * Interactive real map (Leaflet + OpenStreetMap) for waste reporting.
 * Residents click to drop a pin; existing reports render with
 * Red (Pending), Yellow (Assigned), or Green (Completed) status pins.
 */
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { motion } from 'framer-motion';
import L from 'leaflet';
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
  onDropPin?: (pin: DraftPin) => void;
}

// A generic neighborhood center (can be replaced with real coordinates)
const CENTER: [number, number] = [28.6139, 77.209]; // New Delhi-ish default
const ZOOM = 16;

// Convert report x/y (0-100) into lat/lng offsets around CENTER
function xyToLatLng(x: number, y: number): [number, number] {
  const lat = CENTER[0] + (50 - y) * 0.0006;
  const lng = CENTER[1] + (x - 50) * 0.0008;
  return [lat, lng];
}

function makeIcon(color: string, selected: boolean) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:${selected ? 20 : 14}px;height:${selected ? 20 : 14}px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
    iconSize: [selected ? 20 : 14, selected ? 20 : 14],
    iconAnchor: [selected ? 10 : 7, selected ? 10 : 7],
  });
}

function MapClickHandler({ onDropPin }: { onDropPin: (pin: DraftPin) => void }) {
  useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      // Convert back to x/y percentages
      const x = Math.max(0, Math.min(100, Math.round(((lng - CENTER[1]) / 0.0008) + 50)));
      const y = Math.max(0, Math.min(100, Math.round(50 - ((lat - CENTER[0]) / 0.0006))));
      const zone = inferZone(x, y);
      onDropPin({ x, y, ...zone });
    },
  });
  return null;
}

function inferZone(x: number, y: number): { blockId: string; suggestedLocation: string } {
  const inPark = x >= 38 && x <= 62 && y >= 38 && y <= 62;
  if (inPark) return { blockId: 'block-a', suggestedLocation: 'Central Pocket Park' };
  if (x < 50 && y < 50) return { blockId: 'block-a', suggestedLocation: 'Block A · Maple Court' };
  if (x >= 50 && y < 50) return { blockId: 'block-b', suggestedLocation: 'Block B · Oak Terrace' };
  if (x < 50 && y >= 50) return { blockId: 'block-c', suggestedLocation: 'Block C · Cedar Lane' };
  return { blockId: 'block-d', suggestedLocation: 'Block D · Pine Plaza' };
}

export function SvgNeighborhoodMap({
  reports,
  selectedReportId,
  draftPin,
  onSelectReport,
  onDropPin,
}: SvgNeighborhoodMapProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-3"
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
      >
        <span className="flex items-center gap-1.5 font-medium text-foreground">
          Click anywhere on the map to drop a new waste pin
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {Object.entries(PIN_COLOR_BY_STATUS).map(([status, info]) => (
            <motion.span
              key={status}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 + status.length * 0.02, duration: 0.4 }}
              whileHover={{ scale: 1.1 }}
              className="flex items-center gap-1.5"
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: info.hex }}
              />
              {status}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="relative overflow-hidden rounded-xl border border-border"
        style={{ height: 420 }}
      >
        <MapContainer
          center={CENTER}
          zoom={ZOOM}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {onDropPin && <MapClickHandler onDropPin={onDropPin} />}

          {reports.map((report) => {
            const color = PIN_COLOR_BY_STATUS[report.status].hex;
            const isSelected = report.id === selectedReportId;
            const pos = xyToLatLng(report.x, report.y);
            return (
              <Marker
                key={report.id}
                position={pos}
                icon={makeIcon(color, isSelected)}
                eventHandlers={{ click: () => onSelectReport(report.id) }}
              >
                <Popup>
                  <strong>{report.title}</strong>
                  <br />
                  {report.status} · {report.category}
                  <br />
                  {report.location}
                </Popup>
              </Marker>
            );
          })}

          {draftPin && (
            <Marker
              position={xyToLatLng(draftPin.x, draftPin.y)}
              icon={makeIcon('#06B6D4', false)}
            />
          )}
        </MapContainer>
      </motion.div>
    </motion.div>
  );
}