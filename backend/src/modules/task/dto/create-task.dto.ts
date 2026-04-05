import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ProcessingModeDto {
  FAST = 'FAST',
  BALANCED = 'BALANCED',
  THOROUGH = 'THOROUGH',
}

export class CreateTaskDto {
  @ApiProperty({ description: 'Project ID to process' })
  @IsString()
  projectId: string;

  @ApiPropertyOptional({
    enum: ProcessingModeDto,
    default: ProcessingModeDto.FAST,
  })
  @IsOptional()
  @IsEnum(ProcessingModeDto)
  processingMode?: ProcessingModeDto;

  @ApiPropertyOptional({ description: 'Font family for captions' })
  @IsOptional()
  @IsString()
  fontFamily?: string;

  @ApiPropertyOptional({ description: 'Font size for captions' })
  @IsOptional()
  @IsInt()
  @Min(8)
  @Max(120)
  fontSize?: number;

  @ApiPropertyOptional({ description: 'Font color as hex string' })
  @IsOptional()
  @IsString()
  fontColor?: string;

  @ApiPropertyOptional({ description: 'Caption template name' })
  @IsOptional()
  @IsString()
  captionTemplate?: string;

  @ApiPropertyOptional({ description: 'Include B-roll footage', default: false })
  @IsOptional()
  @IsBoolean()
  includeBroll?: boolean;
}
