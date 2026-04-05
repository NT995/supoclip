import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MediaService } from './media.service';

@ApiTags('media')
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get('fonts')
  @ApiOperation({ summary: 'List available fonts for captions' })
  getFonts() {
    return this.mediaService.getAvailableFonts();
  }

  @Get('transitions')
  @ApiOperation({ summary: 'List available video transitions' })
  getTransitions() {
    return this.mediaService.getAvailableTransitions();
  }

  @Get('caption-templates')
  @ApiOperation({ summary: 'List available caption templates' })
  getCaptionTemplates() {
    return this.mediaService.getCaptionTemplates();
  }
}
