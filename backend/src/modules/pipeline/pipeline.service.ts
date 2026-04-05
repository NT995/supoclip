import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TranscriptionStep } from './steps/transcription.step';
import { AnalysisStep } from './steps/analysis.step';
import { OutlineStep } from './steps/outline.step';
import { TimelineStep } from './steps/timeline.step';
import { ScoringStep } from './steps/scoring.step';
import { TitleStep } from './steps/title.step';
import { ClusteringStep } from './steps/clustering.step';
import { Clip, Collection, Transcript } from '@prisma/client';

@Injectable()
export class PipelineService {
  private readonly logger = new Logger(PipelineService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly transcriptionStep: TranscriptionStep,
    private readonly analysisStep: AnalysisStep,
    private readonly outlineStep: OutlineStep,
    private readonly timelineStep: TimelineStep,
    private readonly scoringStep: ScoringStep,
    private readonly titleStep: TitleStep,
    private readonly clusteringStep: ClusteringStep,
  ) {}

  async transcribe(projectId: string, videoPath: string): Promise<Transcript> {
    return this.transcriptionStep.execute(projectId, videoPath);
  }

  async processFast(
    projectId: string,
    taskId: string,
    transcript: Transcript,
  ): Promise<Clip[]> {
    this.logger.log(`Fast mode analysis for project ${projectId}`);

    const analysis = await this.analysisStep.execute(transcript.text);

    const clips: Clip[] = [];
    for (let i = 0; i < analysis.segments.length; i++) {
      const segment = analysis.segments[i];
      const totalScore =
        segment.viralityScore.hookScore +
        segment.viralityScore.engagementScore +
        segment.viralityScore.valueScore +
        segment.viralityScore.shareabilityScore;

      const clip = await this.prisma.clip.create({
        data: {
          projectId,
          taskId,
          title: segment.title,
          text: segment.text,
          startTime: segment.startTime,
          endTime: segment.endTime,
          duration: segment.endTime - segment.startTime,
          hookScore: segment.viralityScore.hookScore,
          engagementScore: segment.viralityScore.engagementScore,
          valueScore: segment.viralityScore.valueScore,
          shareabilityScore: segment.viralityScore.shareabilityScore,
          totalScore,
          hookType: segment.hookType,
          reasoning: segment.reasoning,
          clipOrder: i,
          sortOrder: i,
        },
      });
      clips.push(clip);
    }

    this.logger.log(
      `Fast mode produced ${clips.length} clips for project ${projectId}`,
    );
    return clips;
  }

  async processThorough(
    projectId: string,
    taskId: string,
    transcript: Transcript,
  ): Promise<{ clips: Clip[]; collections: Collection[] }> {
    this.logger.log(`Thorough mode analysis for project ${projectId}`);

    // Step 1: Outline extraction
    const outline = await this.outlineStep.execute(transcript.text);
    this.logger.log(`Outline: ${outline.topics.length} topics identified`);

    // Step 2: Timeline + segment selection
    const timeline = await this.timelineStep.execute(
      transcript.text,
      outline,
    );
    this.logger.log(`Timeline: ${timeline.segments.length} segments selected`);

    // Step 3: Virality scoring
    const scoring = await this.scoringStep.execute(timeline);
    this.logger.log(`Scoring complete for ${scoring.scores.length} segments`);

    // Step 4: Title generation
    const titles = await this.titleStep.execute(timeline);
    this.logger.log(`Titles generated for ${titles.titles.length} segments`);

    // Step 5: Collection clustering
    const clustering = await this.clusteringStep.execute(timeline);
    this.logger.log(
      `Clustering: ${clustering.collections.length} collections created`,
    );

    // Persist clips
    const clips: Clip[] = [];
    for (let i = 0; i < timeline.segments.length; i++) {
      const segment = timeline.segments[i];
      const score = scoring.scores.find((s) => s.segmentIndex === i);
      const titleResult = titles.titles.find((t) => t.segmentIndex === i);

      const totalScore = score
        ? score.viralityScore.hookScore +
          score.viralityScore.engagementScore +
          score.viralityScore.valueScore +
          score.viralityScore.shareabilityScore
        : 0;

      const clip = await this.prisma.clip.create({
        data: {
          projectId,
          taskId,
          title: titleResult?.title || `Segment ${i + 1}`,
          text: segment.text,
          startTime: segment.startTime,
          endTime: segment.endTime,
          duration: segment.endTime - segment.startTime,
          hookScore: score?.viralityScore.hookScore ?? 0,
          engagementScore: score?.viralityScore.engagementScore ?? 0,
          valueScore: score?.viralityScore.valueScore ?? 0,
          shareabilityScore: score?.viralityScore.shareabilityScore ?? 0,
          totalScore,
          hookType: segment.hookType,
          reasoning: score?.reasoning,
          clipOrder: i,
          sortOrder: i,
        },
      });
      clips.push(clip);
    }

    // Persist collections
    const collections: Collection[] = [];
    for (let i = 0; i < clustering.collections.length; i++) {
      const cluster = clustering.collections[i];
      const collection = await this.prisma.collection.create({
        data: {
          projectId,
          title: cluster.title,
          summary: cluster.summary,
          category: cluster.category,
          sortOrder: i,
          clips: {
            create: cluster.segmentIndices
              .filter((idx) => idx < clips.length)
              .map((idx, sortOrder) => ({
                clipId: clips[idx].id,
                sortOrder,
              })),
          },
        },
      });
      collections.push(collection);
    }

    this.logger.log(
      `Thorough mode produced ${clips.length} clips and ${collections.length} collections`,
    );
    return { clips, collections };
  }
}
