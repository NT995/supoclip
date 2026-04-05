import { Link } from 'react-router-dom';
import { MoreVertical, Trash2, Film } from 'lucide-react';
import type { Project } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
  onDelete: (id: string) => void;
}

const statusColors: Record<Project['status'], string> = {
  PENDING: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  PROCESSING: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  COMPLETED: 'bg-green-500/10 text-green-500 border-green-500/20',
  ERROR: 'bg-red-500/10 text-red-500 border-red-500/20',
};

export function ProjectCard({ project, onDelete }: ProjectCardProps) {
  return (
    <Card className="group transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <Link to={`/projects/${project.id}`} className="flex-1">
          <CardTitle className="text-base font-semibold leading-tight hover:underline">
            {project.title}
          </CardTitle>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => onDelete(project.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Film className="h-4 w-4" />
          <span>{project.clips.length} clips</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Badge className={statusColors[project.status]}>{project.status}</Badge>
          <span className="text-xs text-muted-foreground">{formatDate(project.createdAt)}</span>
        </div>
        {project.sourceUrl && (
          <p className="mt-2 truncate text-xs text-muted-foreground">{project.sourceUrl}</p>
        )}
      </CardContent>
    </Card>
  );
}
