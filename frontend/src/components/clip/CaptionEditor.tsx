import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FontSelector } from '@/components/media/FontSelector';
import { ColorPicker } from '@/components/media/ColorPicker';
import type { CaptionPosition } from '@/types';

interface CaptionEditorProps {
  text: string;
  position: CaptionPosition;
  fontFamily: string;
  fontColor: string;
  highlightColor: string;
  highlightWords: string[];
  onTextChange: (text: string) => void;
  onPositionChange: (position: CaptionPosition) => void;
  onFontFamilyChange: (family: string) => void;
  onFontColorChange: (color: string) => void;
  onHighlightColorChange: (color: string) => void;
  onHighlightWordsChange: (words: string[]) => void;
}

export function CaptionEditor({
  text,
  position,
  fontFamily,
  fontColor,
  highlightColor,
  highlightWords,
  onTextChange,
  onPositionChange,
  onFontFamilyChange,
  onFontColorChange,
  onHighlightColorChange,
  onHighlightWordsChange,
}: CaptionEditorProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Caption Editor</h3>

      <div className="space-y-2">
        <Label className="text-xs">Caption Text</Label>
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          placeholder="Enter caption text..."
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Position</Label>
        <Select value={position} onValueChange={(v) => onPositionChange(v as CaptionPosition)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="top">Top</SelectItem>
            <SelectItem value="middle">Middle</SelectItem>
            <SelectItem value="bottom">Bottom</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Font</Label>
        <FontSelector value={fontFamily} onChange={onFontFamilyChange} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs">Font Color</Label>
          <ColorPicker value={fontColor} onChange={onFontColorChange} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Highlight Color</Label>
          <ColorPicker value={highlightColor} onChange={onHighlightColorChange} />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Highlight Words</Label>
        <Input
          value={highlightWords.join(', ')}
          onChange={(e) =>
            onHighlightWordsChange(
              e.target.value
                .split(',')
                .map((w) => w.trim())
                .filter(Boolean)
            )
          }
          placeholder="word1, word2, ..."
        />
        <p className="text-xs text-muted-foreground">Comma-separated words to highlight</p>
      </div>

      <div className="rounded-md border bg-muted/50 p-3">
        <p className="text-xs text-muted-foreground">Preview:</p>
        <p
          className="mt-1 text-sm font-medium"
          style={{ color: fontColor, fontFamily }}
        >
          {text || 'Caption text will appear here...'}
        </p>
      </div>
    </div>
  );
}
