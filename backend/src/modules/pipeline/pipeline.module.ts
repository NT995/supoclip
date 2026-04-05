import { Module } from '@nestjs/common';
import { PipelineService } from './pipeline.service';
import { TranscriptionStep } from './steps/transcription.step';
import { AnalysisStep } from './steps/analysis.step';
import { OutlineStep } from './steps/outline.step';
import { TimelineStep } from './steps/timeline.step';
import { ScoringStep } from './steps/scoring.step';
import { TitleStep } from './steps/title.step';
import { ClusteringStep } from './steps/clustering.step';
import { LlmModule } from '../llm/llm.module';
import { TranscriptionModule } from '../transcription/transcription.module';

@Module({
  imports: [LlmModule, TranscriptionModule],
  providers: [
    PipelineService,
    TranscriptionStep,
    AnalysisStep,
    OutlineStep,
    TimelineStep,
    ScoringStep,
    TitleStep,
    ClusteringStep,
  ],
  exports: [PipelineService],
})
export class PipelineModule {}
