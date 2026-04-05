import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FontSelector } from '@/components/media/FontSelector';
import { TemplateSelector } from '@/components/media/TemplateSelector';
import { Slider } from '@/components/ui/slider';
import { ColorPicker } from '@/components/media/ColorPicker';

interface TaskSettingsProps {
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  captionTemplate: string;
  includeBroll: boolean;
  processingMode: string;
  onFontFamilyChange: (value: string) => void;
  onFontSizeChange: (value: number) => void;
  onFontColorChange: (value: string) => void;
  onCaptionTemplateChange: (value: string) => void;
  onIncludeBrollChange: (value: boolean) => void;
  onProcessingModeChange: (value: string) => void;
}

export function TaskSettings({
  fontFamily,
  fontSize,
  fontColor,
  captionTemplate,
  includeBroll,
  processingMode,
  onFontFamilyChange,
  onFontSizeChange,
  onFontColorChange,
  onCaptionTemplateChange,
  onIncludeBrollChange,
  onProcessingModeChange,
}: TaskSettingsProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Task Settings</h3>

      <div className="space-y-2">
        <Label className="text-xs">Processing Mode</Label>
        <Select value={processingMode} onValueChange={onProcessingModeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="FAST">Fast</SelectItem>
            <SelectItem value="BALANCED">Balanced</SelectItem>
            <SelectItem value="THOROUGH">Thorough</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Font</Label>
        <FontSelector value={fontFamily} onChange={onFontFamilyChange} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Font Size</Label>
          <span className="text-xs text-muted-foreground">{fontSize}px</span>
        </div>
        <Slider
          value={[fontSize]}
          min={12}
          max={72}
          step={1}
          onValueChange={(v) => onFontSizeChange(v[0]!)}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Font Color</Label>
        <ColorPicker value={fontColor} onChange={onFontColorChange} />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Caption Template</Label>
        <TemplateSelector value={captionTemplate} onChange={onCaptionTemplateChange} />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Include B-Roll</Label>
        <Switch checked={includeBroll} onCheckedChange={onIncludeBrollChange} />
      </div>
    </div>
  );
}
