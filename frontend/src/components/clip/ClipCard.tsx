import { Play, Scissors, MoreVertical, Trash2, Download } from 'lucide-react';
import type { Clip } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ViralityBadge } from './ViralityBadge';
import { formatDuration } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface ClipCardProps {
  clip: Clip;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete?: (id: string) => void;
  isDragging?: boolean;
}

export function ClipCard({ clip, isSelected, onSelect, onEdit, onDelete, isDragging }: ClipCardProps) {
  return (
    <Card
      className={cn(
        'group cursor-pointer transition-all',
        isSelected && 'ring-2 ring-primary',
        isDragging && 'opacity-50'
      )}
    >
      <CardContent className="p-3">
        <div className="flex gap-3">
          <div className="relative aspect-video w-32 flex-shrink-0 overflow-hidden rounded-md bg-muted">
            {clip.thumbnailPath ? (
              <img
                src={clip.thumbnailPath}
                alt={clip.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Play className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-xs text-white">
              {formatDuration(clip.duration)}
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onSelect(clip.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <h4 className="text-sm font-medium leading-tight">{clip.title}</h4>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(clip.id)}>
                      <Scissors className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </DropdownMenuItem>
                    {onDelete && (
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => onDelete(clip.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {clip.text && (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{clip.text}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ViralityBadge
                hookScore={clip.hookScore}
                engagementScore={clip.engagementScore}
                valueScore={clip.valueScore}
                shareabilityScore={clip.shareabilityScore}
                totalScore={clip.totalScore}
              />
              {clip.hookType && clip.hookType !== 'none' && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                  {clip.hookType}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
