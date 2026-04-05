import { create } from 'zustand';

interface ProjectStoreState {
  selectedProjectId: string | null;
  filterStatus: string | null;
  searchQuery: string;
  setSelectedProject: (id: string | null) => void;
  setFilterStatus: (status: string | null) => void;
  setSearchQuery: (query: string) => void;
}

export const useProjectStore = create<ProjectStoreState>()((set) => ({
  selectedProjectId: null,
  filterStatus: null,
  searchQuery: '',
  setSelectedProject: (id) => set({ selectedProjectId: id }),
  setFilterStatus: (status) => set({ filterStatus: status }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
