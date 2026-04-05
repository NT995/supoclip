import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { Clip } from '@/types';
import { ClipCard } from './ClipCard';
import { useClipStore } from '@/stores/useClipStore';
import { cn } from '@/lib/utils';

interface ClipListProps {
  clips: Clip[];
  onReorder: (clipIds: string[]) => void;
  onEdit: (id: string) => void;
}

function SortableClipItem({
  clip,
  onEdit,
}: {
  clip: Clip;
  onEdit: (id: string) => void;
}) {
  const { selectedClipIds, toggleClipSelection } = useClipStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: clip.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className={cn('flex items-center gap-2', isDragging && 'z-10')}>
      <button
        className="cursor-grab touch-none p-1 text-muted-foreground hover:text-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1">
        <ClipCard
          clip={clip}
          isSelected={selectedClipIds.includes(clip.id)}
          onSelect={toggleClipSelection}
          onEdit={onEdit}
          isDragging={isDragging}
        />
      </div>
    </div>
  );
}

export function ClipList({ clips, onReorder, onEdit }: ClipListProps) {
  const [items, setItems] = useState(clips);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Sync when clips prop changes
  if (clips.length !== items.length || clips.some((c, i) => c.id !== items[i]?.id)) {
    setItems(clips);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((c) => c.id === active.id);
        const newIndex = prev.findIndex((c) => c.id === over.id);
        const newOrder = arrayMove(prev, oldIndex, newIndex);
        onReorder(newOrder.map((c) => c.id));
        return newOrder;
      });
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-sm text-muted-foreground">No clips yet</p>
        <p className="text-xs text-muted-foreground">Clips will appear here after processing</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {items.map((clip) => (
            <SortableClipItem key={clip.id} clip={clip} onEdit={onEdit} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
