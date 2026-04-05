import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, PlayCircle, Loader2 } from 'lucide-react';
import { useProject } from '@/hooks/useProjects';
import { useClips, useReorderClips } from '@/hooks/useClips';
import { useTasks, useCreateTask } from '@/hooks/useTasks';
import { ClipList } from '@/components/clip/ClipList';
import { CollectionList } from '@/components/collection/CollectionList';
import { PipelineSteps } from '@/components/task/PipelineSteps';
import { TaskProgress } from '@/components/task/TaskProgress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { formatDate } from '@/lib/utils';

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading } = useProject(id);
  const { data: clips } = useClips(id);
  const { data: tasks } = useTasks(id);
  const createTask = useCreateTask();
  const reorderClips = useReorderClips();

  const activeTask = tasks?.find(
    (t) => t.status === 'PROCESSING' || t.status === 'QUEUED'
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center">
        <h2 className="text-lg font-semibold">Project not found</h2>
        <Button variant="link" onClick={() => navigate('/')}>
          Go back to projects
        </Button>
      </div>
    );
  }

  const handleStartProcessing = () => {
    createTask.mutate({
      projectId: project.id,
      processingMode: 'FAST',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="mb-2">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{project.title}</h1>
            <div className="mt-1 flex items-center gap-2">
              <Badge variant="outline">{project.sourceType}</Badge>
              <Badge variant="outline">{project.status}</Badge>
              <span className="text-xs text-muted-foreground">
                Created {formatDate(project.createdAt)}
              </span>
            </div>
          </div>
          {!activeTask && (
            <Button onClick={handleStartProcessing} disabled={createTask.isPending}>
              {createTask.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="mr-2 h-4 w-4" />
              )}
              Process Video
            </Button>
          )}
        </div>
      </div>

      {activeTask && (
        <div className="rounded-lg border bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Processing</h3>
          <TaskProgress taskId={activeTask.id} />
          <Separator className="my-3" />
          <PipelineSteps
            currentStep={activeTask.currentStep}
            stageTimings={activeTask.stageTimings}
          />
        </div>
      )}

      <Tabs defaultValue="clips">
        <TabsList>
          <TabsTrigger value="clips">Clips ({clips?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="collections">
            Collections ({project.collections.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="clips" className="mt-4">
          <ClipList
            clips={clips ?? []}
            onReorder={(clipIds) =>
              reorderClips.mutate({ projectId: project.id, clipIds })
            }
            onEdit={(clipId) => navigate(`/editor/${clipId}`)}
          />
        </TabsContent>
        <TabsContent value="collections" className="mt-4">
          <CollectionList collections={project.collections} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
