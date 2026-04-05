import { useState, useCallback } from 'react';
import type { VideoEffects, CaptionPosition } from '@/types';

const defaultEffects: VideoEffects = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  hue: 0,
  zoom: 100,
};

export function useClipEditor() {
  const [currentClipId, setCurrentClipId] = useState<string | null>(null);
  const [effects, setEffectsState] = useState<VideoEffects>({ ...defaultEffects });
  const [captionText, setCaptionText] = useState('');
  const [captionPosition, setCaptionPosition] = useState<CaptionPosition>('bottom');
  const [highlightWords, setHighlightWords] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);

  const setEffects = useCallback((partial: Partial<VideoEffects>) => {
    setEffectsState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetEffects = useCallback(() => {
    setEffectsState({ ...defaultEffects });
  }, []);

  const loadClip = useCallback(
    (clipId: string, duration: number, text?: string) => {
      setCurrentClipId(clipId);
      setTrimStart(0);
      setTrimEnd(duration);
      setCurrentTime(0);
      setCaptionText(text ?? '');
      setEffectsState({ ...defaultEffects });
      setHighlightWords([]);
    },
    []
  );

  return {
    currentClipId,
    effects,
    captionText,
    captionPosition,
    highlightWords,
    isPlaying,
    currentTime,
    trimStart,
    trimEnd,
    setCurrentClipId,
    setEffects,
    resetEffects,
    setCaptionText,
    setCaptionPosition,
    setHighlightWords,
    setIsPlaying,
    setCurrentTime,
    setTrimStart,
    setTrimEnd,
    loadClip,
  };
}
