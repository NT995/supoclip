import { RotateCcw } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { VideoEffects as VideoEffectsType } from '@/types';

interface VideoEffectsProps {
  effects: VideoEffectsType;
  onChange: (effects: Partial<VideoEffectsType>) => void;
  onReset: () => void;
}

const effectControls: {
  key: keyof VideoEffectsType;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: string;
}[] = [
  { key: 'brightness', label: 'Brightness', min: 0, max: 200, step: 1, defaultValue: 100, unit: '%' },
  { key: 'contrast', label: 'Contrast', min: 0, max: 200, step: 1, defaultValue: 100, unit: '%' },
  { key: 'saturation', label: 'Saturation', min: 0, max: 200, step: 1, defaultValue: 100, unit: '%' },
  { key: 'blur', label: 'Blur', min: 0, max: 20, step: 0.5, defaultValue: 0, unit: 'px' },
  { key: 'hue', label: 'Hue Rotate', min: 0, max: 360, step: 1, defaultValue: 0, unit: 'deg' },
  { key: 'zoom', label: 'Zoom', min: 50, max: 200, step: 1, defaultValue: 100, unit: '%' },
];

export function VideoEffectsPanel({ effects, onChange, onReset }: VideoEffectsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Video Effects</h3>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="mr-1 h-3 w-3" />
          Reset
        </Button>
      </div>
      {effectControls.map((control) => (
        <div key={control.key} className="space-y-1">
          <div className="flex items-center justify-between">
            <Label className="text-xs">{control.label}</Label>
            <span className="text-xs text-muted-foreground">
              {effects[control.key]}{control.unit}
            </span>
          </div>
          <Slider
            value={[effects[control.key]]}
            min={control.min}
            max={control.max}
            step={control.step}
            onValueChange={(v) => onChange({ [control.key]: v[0] })}
          />
        </div>
      ))}
    </div>
  );
}
