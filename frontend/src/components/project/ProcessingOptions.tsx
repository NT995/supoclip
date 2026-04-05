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

interface ProcessingOptionsProps {
  processingMode: string;
  category: string;
  fontFamily: string;
  captionTemplate: string;
  includeBroll: boolean;
  onProcessingModeChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onFontFamilyChange: (value: string) => void;
  onCaptionTemplateChange: (value: string) => void;
  onIncludeBrollChange: (value: boolean) => void;
}

export function ProcessingOptions({
  processingMode,
  category,
  fontFamily,
  captionTemplate,
  includeBroll,
  onProcessingModeChange,
  onCategoryChange,
  onFontFamilyChange,
  onCaptionTemplateChange,
  onIncludeBrollChange,
}: ProcessingOptionsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Processing Mode</Label>
        <Select value={processingMode} onValueChange={onProcessingModeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="FAST">Fast - Quick results</SelectItem>
            <SelectItem value="BALANCED">Balanced - Good quality</SelectItem>
            <SelectItem value="THOROUGH">Thorough - Best quality</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select value={category} onValueChange={onCategoryChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="knowledge">Knowledge</SelectItem>
            <SelectItem value="business">Business</SelectItem>
            <SelectItem value="speech">Speech</SelectItem>
            <SelectItem value="entertainment">Entertainment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Font Family</Label>
        <FontSelector value={fontFamily} onChange={onFontFamilyChange} />
      </div>

      <div className="space-y-2">
        <Label>Caption Template</Label>
        <TemplateSelector value={captionTemplate} onChange={onCaptionTemplateChange} />
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="broll-switch">Include B-Roll</Label>
        <Switch
          id="broll-switch"
          checked={includeBroll}
          onCheckedChange={onIncludeBrollChange}
        />
      </div>
    </div>
  );
}
