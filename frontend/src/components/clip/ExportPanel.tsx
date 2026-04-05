import { useState } from 'react';
import { Download, Smartphone, Film, MonitorPlay } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { ExportPreset } from '@/types';
import { cn } from '@/lib/utils';

interface ExportPanelProps {
  clipId: string;
  onExport: (preset: ExportPreset) => void;
  isExporting?: boolean;
  exportProgress?: number;
}

const presets: { key: ExportPreset; label: string; icon: React.ElementType; specs: string }[] = [
  { key: 'tiktok', label: 'TikTok', icon: Smartphone, specs: '1080x1920, 9:16' },
  { key: 'reels', label: 'Reels', icon: Film, specs: '1080x1920, 9:16' },
  { key: 'shorts', label: 'Shorts', icon: MonitorPlay, specs: '1080x1920, 9:16' },
];

export function ExportPanel({ clipId, onExport, isExporting, exportProgress = 0 }: ExportPanelProps) {
  const [selectedPreset, setSelectedPreset] = useState<ExportPreset | null>(null);

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Export</h3>

      <div className="grid grid-cols-3 gap-2">
        {presets.map((preset) => (
          <button
            key={preset.key}
            onClick={() => setSelectedPreset(preset.key)}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg border p-3 transition-colors',
              selectedPreset === preset.key
                ? 'border-primary bg-primary/5'
                : 'hover:border-primary/50'
            )}
          >
            <preset.icon className="h-5 w-5" />
            <span className="text-xs font-medium">{preset.label}</span>
            <span className="text-[10px] text-muted-foreground">{preset.specs}</span>
          </button>
        ))}
      </div>

      {isExporting && (
        <div className="space-y-2">
          <Progress value={exportProgress} />
          <p className="text-center text-xs text-muted-foreground">
            Exporting... {exportProgress}%
          </p>
        </div>
      )}

      <Button
        className="w-full"
        disabled={!selectedPreset || isExporting || !clipId}
        onClick={() => selectedPreset && onExport(selectedPreset)}
      >
        <Download className="mr-2 h-4 w-4" />
        Export {selectedPreset ? presets.find((p) => p.key === selectedPreset)?.label : ''}
      </Button>
    </div>
  );
}
