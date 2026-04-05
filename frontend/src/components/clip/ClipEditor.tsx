import { Scissors, Merge, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { formatDuration } from '@/lib/utils';

interface ClipEditorProps {
  duration: number;
  trimStart: number;
  trimEnd: number;
  currentTime: number;
  selectedClipCount: number;
  onTrimStartChange: (value: number) => void;
  onTrimEndChange: (value: number) => void;
  onSplit: () => void;
  onMerge: () => void;
  onDelete: () => void;
}

export function ClipEditor({
  duration,
  trimStart,
  trimEnd,
  currentTime,
  selectedClipCount,
  onTrimStartChange,
  onTrimEndChange,
  onSplit,
  onMerge,
  onDelete,
}: ClipEditorProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Clip Editor</h3>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Trim Start</Label>
          <span className="text-xs text-muted-foreground">{formatDuration(trimStart)}</span>
        </div>
        <Slider
          value={[trimStart]}
          min={0}
          max={duration}
          step={0.1}
          onValueChange={(v) => onTrimStartChange(v[0]!)}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Trim End</Label>
          <span className="text-xs text-muted-foreground">{formatDuration(trimEnd)}</span>
        </div>
        <Slider
          value={[trimEnd]}
          min={0}
          max={duration}
          step={0.1}
          onValueChange={(v) => onTrimEndChange(v[0]!)}
        />
      </div>

      <div className="text-xs text-muted-foreground">
        Current: {formatDuration(currentTime)} | Duration: {formatDuration(trimEnd - trimStart)}
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onSplit}>
          <Scissors className="mr-1 h-3 w-3" />
          Split at Current
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onMerge}
          disabled={selectedClipCount < 2}
        >
          <Merge className="mr-1 h-3 w-3" />
          Merge ({selectedClipCount})
        </Button>
        <Button variant="destructive" size="sm" onClick={onDelete}>
          <Trash2 className="mr-1 h-3 w-3" />
          Delete
        </Button>
      </div>
    </div>
  );
}
