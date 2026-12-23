/*
 * Waste report submission form with category pills, map-linked location,
 * and client-side photo compression (max 800px wide) with preview.
 */
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Send, X } from 'lucide-react';
import { WasteCategory } from '@/data/types';
import { compressImageToDataUrl } from '@/lib/image';
import { POINT_RULES } from '@/lib/rules';
import { useGreenBlockStore } from '@/store/useGreenBlockStore';
import { DraftPin } from '@/components/SvgNeighborhoodMap';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const CATEGORIES: WasteCategory[] = ['Plastic', 'Organic', 'E-Waste', 'General'];

interface ReportFormProps {
  draftPin: DraftPin | null;
  onClearPin: () => void;
}

export function ReportForm({ draftPin, onClearPin }: ReportFormProps) {
  const { state, addReport } = useGreenBlockStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WasteCategory>('Plastic');
  const [location, setLocation] = useState('Block A · Maple Court');
  const [blockId, setBlockId] = useState('block-a');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);

  useEffect(() => {
    if (draftPin) {
      setLocation(draftPin.suggestedLocation);
      setBlockId(draftPin.blockId);
    }
  }, [draftPin]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file, 800, 0.78);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to process photo.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const x = draftPin?.x ?? 50;
    const y = draftPin?.y ?? 50;

    addReport({
      title: title || `${category} accumulation near ${location}`,
      category,
      location,
      blockId,
      x,
      y,
      photoDataUrl,
    });

    setTitle('');
    setPhotoDataUrl(undefined);
    setPhotoError(null);
    onClearPin();
  };

  return (
    <Card className="animate-in fade-in zoom-in duration-300">
      <CardHeader>
        <CardTitle className="animate-in fade-in slide-in-from-left-4 duration-300">Report Garbage Accumulation</CardTitle>
        <CardDescription className="animate-in fade-in slide-in-from-left-4 duration-300 delay-70">
          Click the map to place a pin, pick a category, and earn +{POINT_RULES.REPORT_WASTE} pts.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Waste Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <motion.button
                  key={cat}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                    category === cat
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  {cat}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="report-title">
              Issue Description
            </label>
            <Input
              id="report-title"
              placeholder="e.g., Overflowing plastic bottles near gate"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="hover:border-primary/30"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="report-location">
                Location {draftPin ? `(Pin ${draftPin.x}%, ${draftPin.y}%)` : '(Click map to pin)'}
              </label>
              <Input
                id="report-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="hover:border-primary/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground" htmlFor="report-block">
                Neighborhood Block
              </label>
              <select
                id="report-block"
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
                className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:border-primary/30"
              >
                {state.blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Optional Photo (auto-compressed to max 800px)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-muted/50 px-3 py-2 text-xs font-medium hover:bg-muted transition-colors">
                <ImagePlus className="h-4 w-4 text-primary" />
                {compressing ? 'Compressing...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {photoDataUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative inline-block"
                >
                  <img
                    src={photoDataUrl}
                    alt="Uploaded waste preview"
                    className="h-14 w-20 rounded-lg border border-border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-primary p-0.5 text-primary-foreground cursor-pointer transition-transform hover:scale-110"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </motion.div>
              )}
            </div>
            {photoError && <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-destructive"
            >{photoError}</motion.p>}
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={compressing}
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold shadow-sm"
          >
            <Send className="h-4 w-4" />
            Submit Waste Report (+{POINT_RULES.REPORT_WASTE} pts)
          </motion.button>
        </form>
      </CardContent>
    </Card>
  );
}
