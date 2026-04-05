import { Check, Circle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PipelineStep {
  name: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  timing?: number;
}

interface PipelineStepsProps {
  currentStep?: string;
  stageTimings?: Record<string, number>;
}

const steps: { name: string; label: string }[] = [
  { name: 'download', label: 'Download' },
  { name: 'transcribe', label: 'Transcribe' },
  { name: 'analyze', label: 'Analyze' },
  { name: 'clip', label: 'Clip' },
  { name: 'caption', label: 'Captions' },
  { name: 'score', label: 'Score' },
];

function getStepStatus(
  stepName: string,
  currentStep: string | undefined,
  stageTimings: Record<string, number> | undefined
): PipelineStep['status'] {
  if (!currentStep) return 'pending';
  if (stageTimings?.[stepName] !== undefined) return 'completed';
  if (stepName === currentStep) return 'active';
  const currentIndex = steps.findIndex((s) => s.name === currentStep);
  const stepIndex = steps.findIndex((s) => s.name === stepName);
  return stepIndex < currentIndex ? 'completed' : 'pending';
}

export function PipelineSteps({ currentStep, stageTimings }: PipelineStepsProps) {
  return (
    <div className="space-y-2">
      {steps.map((step, index) => {
        const status = getStepStatus(step.name, currentStep, stageTimings);
        const timing = stageTimings?.[step.name];

        return (
          <div key={step.name} className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full border-2',
                  status === 'completed' && 'border-green-500 bg-green-500 text-white',
                  status === 'active' && 'border-blue-500 bg-blue-500/10 text-blue-500',
                  status === 'error' && 'border-red-500 bg-red-500/10 text-red-500',
                  status === 'pending' && 'border-muted-foreground/30'
                )}
              >
                {status === 'completed' && <Check className="h-3 w-3" />}
                {status === 'active' && <Loader2 className="h-3 w-3 animate-spin" />}
                {status === 'pending' && <Circle className="h-2 w-2 fill-muted-foreground/30" />}
                {status === 'error' && <span className="text-xs">!</span>}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'h-4 w-0.5',
                    status === 'completed' ? 'bg-green-500' : 'bg-muted-foreground/20'
                  )}
                />
              )}
            </div>
            <div className="flex flex-1 items-center justify-between">
              <span
                className={cn(
                  'text-xs',
                  status === 'active' && 'font-medium text-foreground',
                  status === 'completed' && 'text-muted-foreground',
                  status === 'pending' && 'text-muted-foreground/60'
                )}
              >
                {step.label}
              </span>
              {timing !== undefined && (
                <span className="text-[10px] text-muted-foreground">{timing.toFixed(1)}s</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
