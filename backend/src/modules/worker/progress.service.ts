import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable, Subject } from 'rxjs';
import { filter, map, finalize } from 'rxjs/operators';
import Redis from 'ioredis';

export interface ProgressUpdate {
  taskId: string;
  progress: number;
  currentStep: string;
  status: 'processing' | 'completed' | 'error';
  message?: string;
  errorCode?: string;
}

@Injectable()
export class ProgressService implements OnModuleDestroy {
  private readonly logger = new Logger(ProgressService.name);
  private readonly publisher: Redis;
  private readonly subscriber: Redis;
  private readonly progressSubject = new Subject<ProgressUpdate>();
  private readonly channelName = 'clipforge:task-progress';

  constructor(private readonly configService: ConfigService) {
    const redisConfig = {
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    };

    this.publisher = new Redis(redisConfig);
    this.subscriber = new Redis(redisConfig);

    this.subscriber.subscribe(this.channelName);
    this.subscriber.on('message', (_channel: string, message: string) => {
      try {
        const update = JSON.parse(message) as ProgressUpdate;
        this.progressSubject.next(update);
      } catch (err) {
        this.logger.error(`Failed to parse progress message: ${err}`);
      }
    });

    this.logger.log('Progress service initialized with Redis pub/sub');
  }

  async publish(update: ProgressUpdate): Promise<void> {
    await this.publisher.publish(
      this.channelName,
      JSON.stringify(update),
    );
  }

  subscribe(taskId: string): Observable<MessageEvent> {
    this.logger.log(`SSE subscription for task ${taskId}`);

    return this.progressSubject.pipe(
      filter((update) => update.taskId === taskId),
      map((update) => {
        return {
          data: JSON.stringify(update),
          type: 'progress',
          id: `${taskId}-${Date.now()}`,
          retry: 5000,
        } as MessageEvent;
      }),
      finalize(() => {
        this.logger.log(`SSE subscription closed for task ${taskId}`);
      }),
    );
  }

  async onModuleDestroy(): Promise<void> {
    this.progressSubject.complete();
    await this.subscriber.unsubscribe(this.channelName);
    await this.subscriber.quit();
    await this.publisher.quit();
  }
}
