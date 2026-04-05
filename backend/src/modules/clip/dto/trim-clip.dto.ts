import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TrimClipDto {
  @ApiProperty({ description: 'New start time in seconds' })
  @IsNumber()
  @Min(0)
  startTime: number;

  @ApiProperty({ description: 'New end time in seconds' })
  @IsNumber()
  @Min(0)
  endTime: number;
}
