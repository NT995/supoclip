import { useState, useEffect } from 'react';
import { Youtube } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface YouTubeInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function YouTubeInput({ value, onChange, error }: YouTubeInputProps) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  useEffect(() => {
    const videoId = extractYouTubeId(value);
    if (videoId) {
      setThumbnailUrl(`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`);
    } else {
      setThumbnailUrl(null);
    }
  }, [value]);

  return (
    <div className="space-y-2">
      <Label htmlFor="youtube-url">YouTube URL</Label>
      <div className="relative">
        <Youtube className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="youtube-url"
          placeholder="https://youtube.com/watch?v=..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-10"
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {thumbnailUrl && (
        <div className="mt-2 overflow-hidden rounded-md border">
          <img
            src={thumbnailUrl}
            alt="Video thumbnail"
            className="aspect-video w-full object-cover"
            onError={() => setThumbnailUrl(null)}
          />
        </div>
      )}
    </div>
  );
}
