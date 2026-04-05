import { create } from 'zustand';
import type { VideoEffects } from '@/types';

interface ClipStoreState {
  selectedClipIds: string[];
  activeClipId: string | null;
  isDragging: boolean;
  effects: VideoEffects;
  captionText: string;
  captionPosition: 'top' | 'middle' | 'bottom';
  setSelectedClips: (ids: string[]) => void;
  toggleClipSelection: (id: string) => void;
  setActiveClip: (id: string | null) => void;
  setIsDragging: (dragging: boolean) => void;
  setEffects: (effects: Partial<VideoEffects>) => void;
  resetEffects: () => void;
  setCaptionText: (text: string) => void;
  setCaptionPosition: (position: 'top' | 'middle' | 'bottom') => void;
}

const defaultEffects: VideoEffects = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  hue: 0,
  zoom: 100,
};

export const useClipStore = create<ClipStoreState>()((set) => ({
  selectedClipIds: [],
  activeClipId: null,
  isDragging: false,
  effects: { ...defaultEffects },
  captionText: '',
  captionPosition: 'bottom',
  setSelectedClips: (ids) => set({ selectedClipIds: ids }),
  toggleClipSelection: (id) =>
    set((state) => ({
      selectedClipIds: state.selectedClipIds.includes(id)
        ? state.selectedClipIds.filter((cid) => cid !== id)
        : [...state.selectedClipIds, id],
    })),
  setActiveClip: (id) => set({ activeClipId: id }),
  setIsDragging: (dragging) => set({ isDragging: dragging }),
  setEffects: (effects) =>
    set((state) => ({ effects: { ...state.effects, ...effects } })),
  resetEffects: () => set({ effects: { ...defaultEffects } }),
  setCaptionText: (text) => set({ captionText: text }),
  setCaptionPosition: (position) => set({ captionPosition: position }),
}));
