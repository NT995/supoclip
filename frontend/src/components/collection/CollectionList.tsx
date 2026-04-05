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
import type { Collection } from '@/types';
import { CollectionCard } from './CollectionCard';

interface CollectionListProps {
  collections: Collection[];
  onReorder?: (ids: string[]) => void;
  onCollectionClick?: (id: string) => void;
}

function SortableCollectionItem({
  collection,
  onClick,
}: {
  collection: Collection;
  onClick?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: collection.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2">
      <button
        className="cursor-grab touch-none p-1 text-muted-foreground hover:text-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1">
        <CollectionCard collection={collection} onClick={onClick} />
      </div>
    </div>
  );
}

export function CollectionList({ collections, onReorder, onCollectionClick }: CollectionListProps) {
  const [items, setItems] = useState(collections);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (collections.length !== items.length || collections.some((c, i) => c.id !== items[i]?.id)) {
    setItems(collections);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((c) => c.id === active.id);
        const newIndex = prev.findIndex((c) => c.id === over.id);
        const newOrder = arrayMove(prev, oldIndex, newIndex);
        onReorder?.(newOrder.map((c) => c.id));
        return newOrder;
      });
    }
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">No collections yet</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {items.map((collection) => (
            <SortableCollectionItem
              key={collection.id}
              collection={collection}
              onClick={() => onCollectionClick?.(collection.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
