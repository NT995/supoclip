import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SplitClipDto {
  @ApiProperty({ description: 'Time in seconds at which to split the clip' })
  @IsNumber()
  @Min(0)
  splitTime: number;
}
