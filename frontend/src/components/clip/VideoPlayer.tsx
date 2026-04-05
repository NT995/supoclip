import { useRef, useState, useCallback, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import type { VideoEffects } from '@/types';
import { formatDuration, cn } from '@/lib/utils';

interface VideoPlayerProps {
  src?: string;
  effects?: VideoEffects;
  startTime?: number;
  endTime?: number;
  onTimeUpdate?: (time: number) => void;
  className?: string;
}

export function VideoPlayer({
  src,
  effects,
  startTime = 0,
  endTime,
  onTimeUpdate,
  className,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const effectiveDuration = endTime ?? duration;

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const time = video.currentTime;
    setCurrentTime(time);
    onTimeUpdate?.(time);
    if (endTime && time >= endTime) {
      video.pause();
      setIsPlaying(false);
    }
  }, [endTime, onTimeUpdate]);

  const handleSeek = useCallback(
    (value: number[]) => {
      const video = videoRef.current;
      if (!video || !value[0]) return;
      const time = (value[0] / 100) * effectiveDuration + startTime;
      video.currentTime = time;
      setCurrentTime(time);
    },
    [effectiveDuration, startTime]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleVolumeChange = useCallback((value: number[]) => {
    const video = videoRef.current;
    if (!video || value[0] === undefined) return;
    const vol = value[0] / 100;
    video.volume = vol;
    setVolume(vol);
  }, []);

  const cyclePlaybackRate = useCallback(() => {
    const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const currentIdx = rates.indexOf(playbackRate);
    const nextIdx = (currentIdx + 1) % rates.length;
    const nextRate = rates[nextIdx]!;
    setPlaybackRate(nextRate);
    if (videoRef.current) videoRef.current.playbackRate = nextRate;
  }, [playbackRate]);

  const toggleFullscreen = useCallback(() => {
    videoRef.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = startTime;
  }, [startTime]);

  const filterStyle = effects
    ? {
        filter: `brightness(${effects.brightness}%) contrast(${effects.contrast}%) saturate(${effects.saturation}%) blur(${effects.blur}px) hue-rotate(${effects.hue}deg)`,
        transform: `scale(${(effects.zoom ?? 100) / 100})`,
      }
    : undefined;

  const seekPercent = effectiveDuration > 0 ? ((currentTime - startTime) / effectiveDuration) * 100 : 0;

  return (
    <div className={cn('overflow-hidden rounded-lg bg-black', className)}>
      <div className="relative aspect-video overflow-hidden">
        {src ? (
          <video
            ref={videoRef}
            src={src}
            className="h-full w-full object-contain"
            style={filterStyle}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => {
              if (videoRef.current) setDuration(videoRef.current.duration);
            }}
            onEnded={() => setIsPlaying(false)}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-white/50">No video loaded</p>
          </div>
        )}
      </div>
      <div className="space-y-2 bg-card p-3">
        <Slider value={[seekPercent]} max={100} step={0.1} onValueChange={handleSeek} />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={togglePlay}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleMute}>
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <div className="w-20">
              <Slider value={[volume * 100]} max={100} step={1} onValueChange={handleVolumeChange} />
            </div>
            <span className="ml-2 text-xs text-muted-foreground">
              {formatDuration(currentTime)} / {formatDuration(effectiveDuration)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={cyclePlaybackRate}>
              {playbackRate}x
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleFullscreen}>
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
