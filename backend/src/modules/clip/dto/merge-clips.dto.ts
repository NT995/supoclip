import { IsArray, IsString, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MergeClipsDto {
  @ApiProperty({
    description: 'Array of clip IDs to merge in order',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(2)
  clipIds: string[];
}
