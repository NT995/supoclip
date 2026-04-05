import { useSSE } from '@/hooks/useSSE';
import { useProgressStore } from '@/stores/useProgressStore';
import { Progress } from '@/components/ui/progress';

interface TaskProgressProps {
  taskId: string;
}

export function TaskProgress({ taskId }: TaskProgressProps) {
  useSSE(taskId);
  const taskProgress = useProgressStore((s) => s.tasks[taskId]);

  const progress = taskProgress?.progress ?? 0;
  const message = taskProgress?.message ?? 'Waiting...';

  return (
    <div className="space-y-1">
      <Progress value={progress} className="h-2" />
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{message}</p>
        <p className="text-xs font-medium">{Math.round(progress)}%</p>
      </div>
    </div>
  );
}
