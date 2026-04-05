import { create } from 'zustand';
import type { TaskProgress } from '@/types';

interface ProgressStoreState {
  tasks: Record<string, TaskProgress>;
  updateTask: (taskId: string, data: Partial<TaskProgress>) => void;
  removeTask: (taskId: string) => void;
  clearAll: () => void;
}

export const useProgressStore = create<ProgressStoreState>()((set) => ({
  tasks: {},
  updateTask: (taskId, data) =>
    set((state) => ({
      tasks: {
        ...state.tasks,
        [taskId]: {
          progress: 0,
          status: 'PROCESSING',
          message: '',
          step: '',
          ...state.tasks[taskId],
          ...data,
        },
      },
    })),
  removeTask: (taskId) =>
    set((state) => {
      const { [taskId]: _, ...rest } = state.tasks;
      void _;
      return { tasks: rest };
    }),
  clearAll: () => set({ tasks: {} }),
}));
