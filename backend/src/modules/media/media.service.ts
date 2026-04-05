import { Injectable, Logger } from '@nestjs/common';

export interface FontInfo {
  family: string;
  variants: string[];
  category: string;
}

export interface TransitionInfo {
  name: string;
  description: string;
  duration: number;
}

export interface CaptionTemplate {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number;
  fontColor: string;
  backgroundColor: string;
  position: 'top' | 'center' | 'bottom';
  style: 'word-by-word' | 'sentence' | 'karaoke';
  preview?: string;
}

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  getAvailableFonts(): FontInfo[] {
    return [
      { family: 'Montserrat', variants: ['400', '700', '900'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['400', '500', '700'], category: 'sans-serif' },
      { family: 'Open Sans', variants: ['400', '600', '700'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['400', '600', '700', '800'], category: 'sans-serif' },
      { family: 'Inter', variants: ['400', '500', '700'], category: 'sans-serif' },
      { family: 'Oswald', variants: ['400', '500', '700'], category: 'sans-serif' },
      { family: 'Bebas Neue', variants: ['400'], category: 'display' },
      { family: 'Bangers', variants: ['400'], category: 'display' },
      { family: 'Permanent Marker', variants: ['400'], category: 'handwriting' },
    ];
  }

  getAvailableTransitions(): TransitionInfo[] {
    return [
      { name: 'fade', description: 'Smooth fade transition', duration: 0.5 },
      { name: 'crossfade', description: 'Cross-dissolve between clips', duration: 0.5 },
      { name: 'wipe-left', description: 'Wipe from right to left', duration: 0.4 },
      { name: 'wipe-right', description: 'Wipe from left to right', duration: 0.4 },
      { name: 'zoom-in', description: 'Zoom in transition', duration: 0.6 },
      { name: 'none', description: 'No transition (hard cut)', duration: 0 },
    ];
  }

  getCaptionTemplates(): CaptionTemplate[] {
    return [
      {
        id: 'classic-white',
        name: 'Classic White',
        fontFamily: 'Montserrat',
        fontSize: 48,
        fontColor: '#FFFFFF',
        backgroundColor: 'rgba(0,0,0,0.6)',
        position: 'bottom',
        style: 'word-by-word',
      },
      {
        id: 'bold-yellow',
        name: 'Bold Yellow',
        fontFamily: 'Bebas Neue',
        fontSize: 56,
        fontColor: '#FFD700',
        backgroundColor: 'transparent',
        position: 'center',
        style: 'word-by-word',
      },
      {
        id: 'hormozi',
        name: 'Hormozi Style',
        fontFamily: 'Montserrat',
        fontSize: 52,
        fontColor: '#FFFFFF',
        backgroundColor: 'transparent',
        position: 'center',
        style: 'karaoke',
      },
      {
        id: 'minimal',
        name: 'Minimal',
        fontFamily: 'Inter',
        fontSize: 40,
        fontColor: '#FFFFFF',
        backgroundColor: 'rgba(0,0,0,0.4)',
        position: 'bottom',
        style: 'sentence',
      },
      {
        id: 'neon-green',
        name: 'Neon Green',
        fontFamily: 'Bangers',
        fontSize: 54,
        fontColor: '#39FF14',
        backgroundColor: 'transparent',
        position: 'center',
        style: 'word-by-word',
      },
    ];
  }
}
