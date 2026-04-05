import { IsString, IsEnum, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SourceTypeDto {
  YOUTUBE = 'YOUTUBE',
  UPLOAD = 'UPLOAD',
}

export class CreateProjectDto {
  @ApiProperty({ description: 'Project title' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ description: 'Source URL (for YouTube)' })
  @IsOptional()
  @IsUrl()
  sourceUrl?: string;

  @ApiProperty({ enum: SourceTypeDto, description: 'Source type' })
  @IsEnum(SourceTypeDto)
  sourceType: SourceTypeDto;

  @ApiProperty({ description: 'User ID who owns the project' })
  @IsString()
  userId: string;
}
