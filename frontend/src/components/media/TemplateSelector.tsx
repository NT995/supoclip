import { cn } from '@/lib/utils';

interface TemplateSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

const templates = [
  {
    id: 'default',
    name: 'Default',
    preview: 'Aa',
    style: 'text-white font-bold',
    bg: 'bg-gradient-to-br from-stone-700 to-stone-900',
  },
  {
    id: 'bold-pop',
    name: 'Bold Pop',
    preview: 'Aa',
    style: 'text-yellow-400 font-black',
    bg: 'bg-gradient-to-br from-purple-700 to-pink-600',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    preview: 'Aa',
    style: 'text-white/80 font-light',
    bg: 'bg-gradient-to-br from-gray-800 to-gray-900',
  },
  {
    id: 'neon',
    name: 'Neon',
    preview: 'Aa',
    style: 'text-green-400 font-bold',
    bg: 'bg-gradient-to-br from-gray-900 to-black',
  },
  {
    id: 'cinematic',
    name: 'Cinematic',
    preview: 'Aa',
    style: 'text-amber-200 font-serif italic',
    bg: 'bg-gradient-to-br from-amber-900 to-stone-900',
  },
  {
    id: 'podcast',
    name: 'Podcast',
    preview: 'Aa',
    style: 'text-sky-300 font-semibold',
    bg: 'bg-gradient-to-br from-sky-900 to-indigo-900',
  },
];

export function TemplateSelector({ value, onChange }: TemplateSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          onClick={() => onChange(template.id)}
          className={cn(
            'flex flex-col items-center gap-1 rounded-lg border p-2 transition-all',
            value === template.id ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50'
          )}
        >
          <div
            className={cn(
              'flex h-10 w-full items-center justify-center rounded text-lg',
              template.bg,
              template.style
            )}
          >
            {template.preview}
          </div>
          <span className="text-[10px] text-muted-foreground">{template.name}</span>
        </button>
      ))}
    </div>
  );
}
