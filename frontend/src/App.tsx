import { Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { HomePage } from '@/routes/HomePage';
import { TaskListPage } from '@/routes/TaskListPage';
import { ProjectPage } from '@/routes/ProjectPage';
import { ClipEditorPage } from '@/routes/ClipEditorPage';
import { SettingsPage } from '@/routes/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tasks" element={<TaskListPage />} />
        <Route path="/projects/:id" element={<ProjectPage />} />
        <Route path="/editor/:clipId" element={<ClipEditorPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
