import { FolderOpen, Film } from 'lucide-react';
import type { Collection } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CollectionCardProps {
  collection: Collection;
  onClick?: () => void;
}

export function CollectionCard({ collection, onClick }: CollectionCardProps) {
  return (
    <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={onClick}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-semibold">{collection.title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {collection.summary && (
          <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{collection.summary}</p>
        )}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Film className="h-3 w-3" />
            <span>{collection.clips.length} clips</span>
          </div>
          {collection.category && (
            <Badge variant="secondary" className="text-[10px]">
              {collection.category}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
