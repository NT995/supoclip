import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createProjectSchema, type CreateProjectInput } from '@/schemas/forms';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { YouTubeInput } from './YouTubeInput';
import { UploadZone } from './UploadZone';
import { ProcessingOptions } from './ProcessingOptions';
import { Loader2 } from 'lucide-react';

interface ProjectFormProps {
  onSubmit: (data: CreateProjectInput) => void;
  onUpload: (file: File, title: string) => void;
  isLoading?: boolean;
}

export function ProjectForm({ onSubmit, onUpload, isLoading }: ProjectFormProps) {
  const [sourceTab, setSourceTab] = useState('url');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      title: '',
      url: '',
      processingMode: 'FAST',
      category: 'general',
      outputFormat: 'vertical',
      fontSize: 32,
      fontColor: '#FFFFFF',
      captionTemplate: 'default',
      includeBroll: false,
    },
  });

  const url = watch('url') ?? '';
  const processingMode = watch('processingMode');
  const category = watch('category');
  const fontFamily = watch('fontFamily') ?? '';
  const captionTemplate = watch('captionTemplate');
  const includeBroll = watch('includeBroll');

  const handleFormSubmit = handleSubmit((data) => {
    if (sourceTab === 'upload' && uploadFile) {
      onUpload(uploadFile, data.title);
    } else {
      onSubmit(data);
    }
  });

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Project Title</Label>
        <Input id="title" placeholder="My awesome video" {...register('title')} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <Tabs value={sourceTab} onValueChange={setSourceTab}>
        <TabsList className="w-full">
          <TabsTrigger value="url" className="flex-1">
            YouTube URL
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex-1">
            Upload File
          </TabsTrigger>
        </TabsList>
        <TabsContent value="url">
          <YouTubeInput
            value={url}
            onChange={(v) => setValue('url', v)}
            error={errors.url?.message}
          />
        </TabsContent>
        <TabsContent value="upload">
          <UploadZone onFileSelect={setUploadFile} />
        </TabsContent>
      </Tabs>

      <ProcessingOptions
        processingMode={processingMode}
        category={category}
        fontFamily={fontFamily}
        captionTemplate={captionTemplate}
        includeBroll={includeBroll}
        onProcessingModeChange={(v) => setValue('processingMode', v as CreateProjectInput['processingMode'])}
        onCategoryChange={(v) => setValue('category', v as CreateProjectInput['category'])}
        onFontFamilyChange={(v) => setValue('fontFamily', v)}
        onCaptionTemplateChange={(v) => setValue('captionTemplate', v)}
        onIncludeBrollChange={(v) => setValue('includeBroll', v)}
      />

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Create Project
      </Button>
    </form>
  );
}
