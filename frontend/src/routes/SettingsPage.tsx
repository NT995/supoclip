import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { settingsSchema, type SettingsInput } from '@/schemas/forms';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FontSelector } from '@/components/media/FontSelector';
import { ColorPicker } from '@/components/media/ColorPicker';
import { useThemeStore } from '@/stores/useThemeStore';
import { toast } from 'sonner';

export function SettingsPage() {
  const { theme, toggleTheme } = useThemeStore();

  const { handleSubmit, setValue, watch } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      defaultProcessingMode: 'FAST',
      defaultFontFamily: 'Inter',
      defaultFontSize: 32,
      defaultFontColor: '#FFFFFF',
      autoExportPreset: 'tiktok',
      includeBrollByDefault: false,
    },
  });

  const values = watch();

  const onSubmit = handleSubmit(() => {
    toast.success('Settings saved');
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure your preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Customize the look and feel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label>Dark Mode</Label>
              <p className="text-xs text-muted-foreground">Toggle dark mode theme</p>
            </div>
            <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
          </div>
        </CardContent>
      </Card>

      <form onSubmit={onSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Processing Defaults</CardTitle>
            <CardDescription>Default settings for new tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Processing Mode</Label>
              <Select
                value={values.defaultProcessingMode}
                onValueChange={(v) => setValue('defaultProcessingMode', v as SettingsInput['defaultProcessingMode'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FAST">Fast</SelectItem>
                  <SelectItem value="BALANCED">Balanced</SelectItem>
                  <SelectItem value="THOROUGH">Thorough</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Export Preset</Label>
              <Select
                value={values.autoExportPreset}
                onValueChange={(v) => setValue('autoExportPreset', v as SettingsInput['autoExportPreset'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="reels">Reels</SelectItem>
                  <SelectItem value="shorts">Shorts</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label>Include B-Roll by Default</Label>
              <Switch
                checked={values.includeBrollByDefault}
                onCheckedChange={(v) => setValue('includeBrollByDefault', v)}
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label>Default Font</Label>
              <FontSelector
                value={values.defaultFontFamily}
                onChange={(v) => setValue('defaultFontFamily', v)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Default Font Size</Label>
                <span className="text-xs text-muted-foreground">{values.defaultFontSize}px</span>
              </div>
              <Slider
                value={[values.defaultFontSize]}
                min={12}
                max={72}
                step={1}
                onValueChange={(v) => setValue('defaultFontSize', v[0]!)}
              />
            </div>

            <div className="space-y-2">
              <Label>Default Font Color</Label>
              <ColorPicker
                value={values.defaultFontColor}
                onChange={(v) => setValue('defaultFontColor', v)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-4">
          <Button type="submit" className="w-full">
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
