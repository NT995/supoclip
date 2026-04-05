import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useClip, useTrimClip, useSplitClip, useMergeClips, useExportClip } from '@/hooks/useClips';
import { useClipEditor } from '@/hooks/useClipEditor';
import { useClipStore } from '@/stores/useClipStore';
import { VideoPlayer } from '@/components/clip/VideoPlayer';
import { VideoEffectsPanel } from '@/components/clip/VideoEffects';
import { ClipEditor } from '@/components/clip/ClipEditor';
import { CaptionEditor } from '@/components/clip/CaptionEditor';
import { ExportPanel } from '@/components/clip/ExportPanel';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

export function ClipEditorPage() {
  const { clipId } = useParams<{ clipId: string }>();
  const navigate = useNavigate();
  const { data: clip, isLoading } = useClip(clipId);
  const trimClip = useTrimClip();
  const splitClip = useSplitClip();
  const mergeClips = useMergeClips();
  const exportClip = useExportClip();
  const { selectedClipIds } = useClipStore();

  const editor = useClipEditor();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="aspect-video w-full" />
      </div>
    );
  }

  if (!clip) {
    return (
      <div className="flex flex-col items-center justify-center p-16 text-center">
        <h2 className="text-lg font-semibold">Clip not found</h2>
        <Button variant="link" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-2">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">{clip.title}</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <VideoPlayer
            src={clip.filePath}
            effects={editor.effects}
            startTime={editor.trimStart}
            endTime={editor.trimEnd}
            onTimeUpdate={editor.setCurrentTime}
          />

          <div className="mt-4">
            <ClipEditor
              duration={clip.duration}
              trimStart={editor.trimStart}
              trimEnd={editor.trimEnd}
              currentTime={editor.currentTime}
              selectedClipCount={selectedClipIds.length}
              onTrimStartChange={editor.setTrimStart}
              onTrimEndChange={editor.setTrimEnd}
              onSplit={() => {
                if (clipId) {
                  splitClip.mutate({ clipId, splitTime: editor.currentTime });
                }
              }}
              onMerge={() => {
                if (selectedClipIds.length >= 2) {
                  mergeClips.mutate(selectedClipIds);
                }
              }}
              onDelete={() => navigate(-1)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <Tabs defaultValue="effects">
            <TabsList className="w-full">
              <TabsTrigger value="effects" className="flex-1">
                Effects
              </TabsTrigger>
              <TabsTrigger value="captions" className="flex-1">
                Captions
              </TabsTrigger>
              <TabsTrigger value="export" className="flex-1">
                Export
              </TabsTrigger>
            </TabsList>

            <TabsContent value="effects">
              <VideoEffectsPanel
                effects={editor.effects}
                onChange={editor.setEffects}
                onReset={editor.resetEffects}
              />
            </TabsContent>

            <TabsContent value="captions">
              <CaptionEditor
                text={editor.captionText}
                position={editor.captionPosition}
                fontFamily="Inter"
                fontColor="#FFFFFF"
                highlightColor="#FFFF00"
                highlightWords={editor.highlightWords}
                onTextChange={editor.setCaptionText}
                onPositionChange={editor.setCaptionPosition}
                onFontFamilyChange={() => {}}
                onFontColorChange={() => {}}
                onHighlightColorChange={() => {}}
                onHighlightWordsChange={editor.setHighlightWords}
              />
            </TabsContent>

            <TabsContent value="export">
              <ExportPanel
                clipId={clip.id}
                onExport={(preset) => {
                  exportClip.mutate({
                    preset,
                    clipId: clip.id,
                    effects: editor.effects,
                    captionPosition: editor.captionPosition,
                  });
                }}
                isExporting={exportClip.isPending}
              />

              <div className="mt-4">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => {
                    if (clipId) {
                      trimClip.mutate({
                        clipId,
                        startTime: editor.trimStart,
                        endTime: editor.trimEnd,
                      });
                    }
                  }}
                  disabled={trimClip.isPending}
                >
                  Save Trim
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
