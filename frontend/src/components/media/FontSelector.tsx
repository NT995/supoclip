import { Upload } from 'lucide-react';
import { useFonts, useUploadFont } from '@/hooks/useFonts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface FontSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const defaultFonts = [
  { name: 'Inter', family: 'Inter' },
  { name: 'Montserrat', family: 'Montserrat' },
  { name: 'Roboto', family: 'Roboto' },
  { name: 'Open Sans', family: 'Open Sans' },
  { name: 'Poppins', family: 'Poppins' },
  { name: 'Arial', family: 'Arial' },
];

export function FontSelector({ value, onChange }: FontSelectorProps) {
  const { data: customFonts } = useFonts();
  const uploadFont = useUploadFont();

  const allFonts = [
    ...defaultFonts,
    ...(customFonts?.map((f) => ({ name: f.name, family: f.family })) ?? []),
  ];

  const handleUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ttf,.otf,.woff,.woff2';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) uploadFont.mutate(file);
    };
    input.click();
  };

  return (
    <div className="flex gap-2">
      <Select value={value || 'Inter'} onValueChange={onChange}>
        <SelectTrigger className="flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allFonts.map((font) => (
            <SelectItem key={font.family} value={font.family}>
              <span style={{ fontFamily: font.family }}>{font.name}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="icon"
        onClick={handleUpload}
        disabled={uploadFont.isPending}
        title="Upload font"
      >
        <Upload className="h-4 w-4" />
      </Button>
    </div>
  );
}
