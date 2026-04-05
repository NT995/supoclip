import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

interface ViralityBadgeProps {
  hookScore?: number;
  engagementScore?: number;
  valueScore?: number;
  shareabilityScore?: number;
  totalScore?: number;
  className?: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'bg-green-500/10 text-green-500 border-green-500/20';
  if (score >= 60) return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
  if (score >= 40) return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
  return 'bg-red-500/10 text-red-500 border-red-500/20';
}

export function ViralityBadge({
  hookScore = 0,
  engagementScore = 0,
  valueScore = 0,
  shareabilityScore = 0,
  totalScore = 0,
  className,
}: ViralityBadgeProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Badge className={cn(getScoreColor(totalScore), className)}>
            {totalScore}/100
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between gap-4">
              <span>Hook</span>
              <span className="font-medium">{hookScore}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Engagement</span>
              <span className="font-medium">{engagementScore}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Value</span>
              <span className="font-medium">{valueScore}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Shareability</span>
              <span className="font-medium">{shareabilityScore}</span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
