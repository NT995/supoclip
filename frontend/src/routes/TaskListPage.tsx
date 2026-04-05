import { useState } from 'react';
import { useTasks, useCancelTask, useResumeTask, useDeleteTask } from '@/hooks/useTasks';
import { TaskCard } from '@/components/task/TaskCard';
import { BatchActions } from '@/components/task/BatchActions';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function TaskListPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { data: tasks, isLoading } = useTasks();
  const cancelTask = useCancelTask();
  const resumeTask = useResumeTask();
  const deleteTask = useDeleteTask();

  const filteredTasks = tasks?.filter(
    (t) => statusFilter === 'all' || t.status === statusFilter
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBatchCancel = () => {
    selectedIds.forEach((id) => cancelTask.mutate(id));
    setSelectedIds([]);
  };

  const handleBatchResume = () => {
    selectedIds.forEach((id) => resumeTask.mutate(id));
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    selectedIds.forEach((id) => deleteTask.mutate(id));
    setSelectedIds([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and manage processing tasks
          </p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="QUEUED">Queued</SelectItem>
            <SelectItem value="PROCESSING">Processing</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="ERROR">Error</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : filteredTasks && filteredTasks.length > 0 ? (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isSelected={selectedIds.includes(task.id)}
              onSelect={toggleSelect}
              onCancel={(id) => cancelTask.mutate(id)}
              onResume={(id) => resumeTask.mutate(id)}
              onDelete={(id) => deleteTask.mutate(id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
          <h3 className="text-lg font-semibold">No tasks</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Tasks will appear here when you process a project
          </p>
        </div>
      )}

      <BatchActions
        selectedCount={selectedIds.length}
        onCancel={handleBatchCancel}
        onResume={handleBatchResume}
        onDelete={handleBatchDelete}
        onClearSelection={() => setSelectedIds([])}
      />
    </div>
  );
}
