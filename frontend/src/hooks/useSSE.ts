import { useEffect, useRef } from 'react';
import { useProgressStore } from '@/stores/useProgressStore';

export function useSSE(taskId: string | null) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const updateTask = useProgressStore((s) => s.updateTask);
  const removeTask = useProgressStore((s) => s.removeTask);

  useEffect(() => {
    if (!taskId) return;

    const connect = () => {
      const es = new EventSource(`/api/tasks/${taskId}/progress`);
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as {
            progress?: number;
            status?: string;
            message?: string;
            step?: string;
          };
          updateTask(taskId, {
            progress: data.progress ?? 0,
            status: data.status ?? 'PROCESSING',
            message: data.message ?? '',
            step: data.step ?? '',
          });

          if (data.status === 'COMPLETED' || data.status === 'ERROR' || data.status === 'CANCELLED') {
            es.close();
          }
        } catch {
          // ignore parse errors
        }
      };

      es.onerror = () => {
        es.close();
        // Auto-reconnect after 3 seconds
        setTimeout(() => {
          if (eventSourceRef.current === es) {
            connect();
          }
        }, 3000);
      };
    };

    connect();

    return () => {
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
      removeTask(taskId);
    };
  }, [taskId, updateTask, removeTask]);
}
