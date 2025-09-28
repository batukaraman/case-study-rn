import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Task } from '@/db/schema';
import {
  getTasksByListId,
  deleteTask,
  updateTask as qUpdateTask,
  createTask as qCreateTask,
} from '@/queries/tasks';
import TaskViewSheet, { TaskViewSheetRef } from '@/components/sheets/TaskViewSheet';
import TaskEditSheet, { TaskEditSheetRef } from '@/components/sheets/TaskEditSheet';
import TaskCreateSheet, { TaskCreateSheetRef } from '@/components/sheets/TaskCreateSheet';

type TasksContextValue = {
  tasks: Task[];
  loading: boolean;
  openCreate: () => void;
  openView: (task: Task) => void;
  openEdit: (task: Task) => void;
  addTaskLocal: (task: Task) => void;
  updateTaskLocal: (task: Task) => void;
  removeTaskLocal: (taskId: number) => void;
  refresh: (showFeedback?: boolean) => Promise<void>;
};

const TasksContext = createContext<TasksContextValue | null>(null);

export const useTasks = () => {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used within TasksProvider');
  return ctx;
};

export default function TasksProvider({
  children,
  listId,
}: {
  children: React.ReactNode;
  listId: number;
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const viewRef = useRef<TaskViewSheetRef>(null);
  const editRef = useRef<TaskEditSheetRef>(null);
  const createRef = useRef<TaskCreateSheetRef>(null);

  const fetchTasks = async (showFeedback = false) => {
    if (showFeedback) {
    } else {
      setLoading(true);
    }
    try {
      const res = await getTasksByListId(listId);
      setTasks(res);
    } catch (e) {
      console.error('Failed to fetch tasks:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [listId]);

  const addTaskLocal = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const updateTaskLocal = (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  const removeTaskLocal = (taskId: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const openCreate = () => {
    createRef.current?.open?.();
  };

  const openView = (task: Task) => {
    viewRef.current?.open(task);
  };

  const openEdit = (task: Task) => {
    editRef.current?.open(task);
  };

  const createTaskAndAdd = async (payload: Parameters<typeof qCreateTask>[0]) => {
    try {
      const created = await qCreateTask(payload);
      if (created && (created as any).id) {
        addTaskLocal(created as Task); // Sadece burada ekleniyor
        return created as Task;
      } else {
        console.warn(
          'createTask did not return created task. Consider returning created task from query.'
        );
      }
    } catch (e) {
      console.error('createTaskAndAdd error', e);
      throw e;
    }
  };

  const updateTaskAndLocal = async (id: number, updates: Partial<Task>) => {
    try {
      const updated = await qUpdateTask(id, updates as any);
      if (updated && (updated as any).id) {
        updateTaskLocal(updated as Task);
        return updated as Task;
      } else {
        updateTaskLocal({ id, ...(updates as any) } as Task);
      }
    } catch (e) {
      console.error('updateTaskAndLocal error', e);
      throw e;
    }
  };

  const deleteTaskAndLocal = async (id: number) => {
    try {
      await deleteTask(id);
      removeTaskLocal(id);
    } catch (e) {
      console.error('deleteTaskAndLocal error', e);
      throw e;
    }
  };

  const value: TasksContextValue = {
    tasks,
    loading,
    openCreate,
    openView,
    openEdit,
    addTaskLocal,
    updateTaskLocal,
    removeTaskLocal,
    refresh: fetchTasks,
  };

  return (
    <TasksContext.Provider value={value}>
      {children}

      {/* Sheets live here — only in Tasks screen */}
      <TaskCreateSheet ref={createRef as any} listId={listId} createTask={createTaskAndAdd} />

      <TaskViewSheet
        ref={viewRef}
        taskEditSheetRef={editRef}
        onRemove={async (task) => {
          try {
            await deleteTaskAndLocal(task.id);
          } catch (e) {}
        }}
      />

      <TaskEditSheet
        ref={editRef}
        onSave={async (updatedTask?: Task) => {
          if (updatedTask && (updatedTask as any).id) {
            updateTaskLocal(updatedTask);
            return;
          }
        }}
        updateTask={updateTaskAndLocal}
      />
    </TasksContext.Provider>
  );
}
