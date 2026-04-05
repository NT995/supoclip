import { Link } from 'react-router-dom';
import {
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MoreVertical,
  Pause,
  Play,
  Trash2,
} from 'lucide-react';
import type { Task } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TaskProgress } from './TaskProgress';
import { formatDate } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCancel: (id: string) => void;
  onResume: (id: string) => void;
  onDelete: (id: string) => void;
}

const statusConfig: Record<Task['status'], { icon: React.ElementType; color: string; label: string }> = {
  QUEUED: { icon: Clock, color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', label: 'Queued' },
  PROCESSING: { icon: Loader2, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20', label: 'Processing' },
  COMPLETED: { icon: CheckCircle2, color: 'bg-green-500/10 text-green-500 border-green-500/20', label: 'Completed' },
  ERROR: { icon: XCircle, color: 'bg-red-500/10 text-red-500 border-red-500/20', label: 'Error' },
  CANCELLED: { icon: AlertCircle, color: 'bg-gray-500/10 text-gray-500 border-gray-500/20', label: 'Cancelled' },
};

export function TaskCard({ task, isSelected, onSelect, onCancel, onResume, onDelete }: TaskCardProps) {
  const config = statusConfig[task.status];
  const StatusIcon = config.icon;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={isSelected}
            onCheckedChange={() => onSelect(task.id)}
            className="mt-1"
          />
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <Link
                  to={`/projects/${task.projectId}`}
                  className="text-sm font-medium hover:underline"
                >
                  Task {task.id.slice(0, 8)}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <Badge className={config.color}>
                    <StatusIcon
                      className={`mr-1 h-3 w-3 ${task.status === 'PROCESSING' ? 'animate-spin' : ''}`}
                    />
                    {config.label}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {task.processingMode}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">{formatDate(task.createdAt)}</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(task.status === 'PROCESSING' || task.status === 'QUEUED') && (
                      <DropdownMenuItem onClick={() => onCancel(task.id)}>
                        <Pause className="mr-2 h-4 w-4" />
                        Cancel
                      </DropdownMenuItem>
                    )}
                    {task.status === 'CANCELLED' && (
                      <DropdownMenuItem onClick={() => onResume(task.id)}>
                        <Play className="mr-2 h-4 w-4" />
                        Resume
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => onDelete(task.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {(task.status === 'PROCESSING' || task.status === 'QUEUED') && (
              <TaskProgress taskId={task.id} />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
