import { X, Pause, Play, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BatchActionsProps {
  selectedCount: number;
  onCancel: () => void;
  onResume: () => void;
  onDelete: () => void;
  onClearSelection: () => void;
}

export function BatchActions({
  selectedCount,
  onCancel,
  onResume,
  onDelete,
  onClearSelection,
}: BatchActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-lg border bg-card p-3 shadow-lg">
        <span className="mr-2 text-sm font-medium">{selectedCount} selected</span>
        <Button variant="outline" size="sm" onClick={onCancel}>
          <Pause className="mr-1 h-3 w-3" />
          Cancel
        </Button>
        <Button variant="outline" size="sm" onClick={onResume}>
          <Play className="mr-1 h-3 w-3" />
          Resume
        </Button>
        <Button variant="destructive" size="sm" onClick={onDelete}>
          <Trash2 className="mr-1 h-3 w-3" />
          Delete
        </Button>
        <Button variant="ghost" size="icon" className="ml-2 h-7 w-7" onClick={onClearSelection}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
