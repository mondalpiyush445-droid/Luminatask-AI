import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Task, SyncConflictLog, SyncStatus } from '../types';

// Read configuration from environment variables statically so Vite replaces them at build/dev-time
// @ts-ignore
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
// @ts-ignore
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabase: SupabaseClient | null = null;
let isRealSupabaseConfigured = false;

if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'MY_SUPABASE_URL') {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isRealSupabaseConfigured = true;
    console.log('LuminaTask: Supabase client initialized successfully.');
  } catch (err) {
    console.error('LuminaTask: Failed to initialize Supabase client:', err);
  }
} else {
  console.warn(
    'LuminaTask: Supabase credentials not found in env. Running in Local Offline-First Mode (Simulated Cloud Sync).'
  );
}

// Global listeners for sync status
type SyncStatusListener = (status: SyncStatus) => void;
type ConflictListener = (conflicts: SyncConflictLog[]) => void;
type TasksListener = (tasks: Task[]) => void;

const syncListeners = new Set<SyncStatusListener>();
const conflictListeners = new Set<ConflictListener>();
const tasksListeners = new Set<TasksListener>();

let currentSyncStatus: SyncStatus = 'idle';
let manualOfflineOverride = false;
let lastSyncError = localStorage.getItem('lumina_last_sync_error') || '';

export const getLastSyncError = (): string => {
  return lastSyncError;
};

export const setLastSyncError = (error: string) => {
  lastSyncError = error;
  if (error) {
    localStorage.setItem('lumina_last_sync_error', error);
  } else {
    localStorage.removeItem('lumina_last_sync_error');
  }
};

// Simulated cloud database in LocalStorage (to mock the Supabase tables)
const SIMULATED_CLOUD_KEY = 'lumina_simulated_cloud_tasks';
// Local task store
const LOCAL_TASKS_KEY = 'lumina_local_tasks';
// Sync conflict log store
const CONFLICT_LOG_KEY = 'lumina_sync_conflicts';

// Initialize default data if empty
const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1',
    user_id: 'user-demo',
    title: 'Design high-fidelity mockups',
    completed: false,
    priority: 'high',
    category: 'High Priority',
    due_date: 'Today',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'task-2',
    user_id: 'user-demo',
    title: 'Review feedback from stakeholders',
    completed: false,
    priority: 'medium',
    category: 'Stakeholders',
    due_date: 'Tomorrow',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    updated_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  }
];

// Helper to get items from local storage with safety
const getLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setLocalStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
};

// Initial state setup
if (!localStorage.getItem(LOCAL_TASKS_KEY)) {
  setLocalStorage(LOCAL_TASKS_KEY, DEFAULT_TASKS);
}
if (!localStorage.getItem(SIMULATED_CLOUD_KEY)) {
  // Cloud starts in sync with local
  setLocalStorage(SIMULATED_CLOUD_KEY, DEFAULT_TASKS);
}

// Core State API
export const getLocalTasks = (): Task[] => {
  const all = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
  return all.filter(t => !t.deleted);
};

export const getCloudTasksMock = (): Task[] => {
  return getLocalStorage<Task[]>(SIMULATED_CLOUD_KEY, []);
};

export const getConflictLogs = (): SyncConflictLog[] => {
  return getLocalStorage<SyncConflictLog[]>(CONFLICT_LOG_KEY, []);
};

export const clearConflictLogs = (): void => {
  setLocalStorage(CONFLICT_LOG_KEY, []);
  notifyConflicts();
};

// Listeners helper
export const subscribeToSyncStatus = (listener: SyncStatusListener) => {
  syncListeners.add(listener);
  listener(currentSyncStatus);
  return () => syncListeners.delete(listener);
};

export const subscribeToConflicts = (listener: ConflictListener) => {
  conflictListeners.add(listener);
  listener(getConflictLogs());
  return () => conflictListeners.delete(listener);
};

export const subscribeToTasks = (listener: TasksListener) => {
  tasksListeners.add(listener);
  listener(getLocalTasks());
  return () => tasksListeners.delete(listener);
};

const notifySyncStatus = (status: SyncStatus) => {
  currentSyncStatus = status;
  syncListeners.forEach(l => l(status));
};

const notifyConflicts = () => {
  const logs = getConflictLogs();
  conflictListeners.forEach(l => l(logs));
};

const notifyTasks = () => {
  const active = getLocalTasks();
  tasksListeners.forEach(l => l(active));
};

// Network status checking
export const isOnline = (): boolean => {
  if (manualOfflineOverride) return false;
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
};

export const setManualOfflineOverride = (offline: boolean) => {
  manualOfflineOverride = offline;
  if (offline) {
    notifySyncStatus('offline');
  } else {
    notifySyncStatus('idle');
    // Auto sync on reconnection
    triggerSync();
  }
};

export const getManualOfflineOverride = () => manualOfflineOverride;

// Sync Engine (Conflict resolution & merging)
export const triggerSync = async (): Promise<boolean> => {
  if (!isOnline()) {
    notifySyncStatus('offline');
    return false;
  }

  notifySyncStatus('syncing');

  // Add artificial lag for beautiful sync indicator visualization!
  await new Promise(resolve => setTimeout(resolve, 1500));

  try {
    const localTasks = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
    let conflictsFound: SyncConflictLog[] = [];
    const currentConflicts = getConflictLogs();

    if (isRealSupabaseConfigured && supabase) {
      // --- REAL SUPABASE SYNC ---
      // 1. Fetch cloud tasks
      const { data: cloudTasks, error } = await supabase
        .from('tasks')
        .select('*');

      if (error) throw error;

      const cloudTasksMap = new Map<string, Task>();
      (cloudTasks || []).forEach((t: any) => {
        cloudTasksMap.set(t.id, {
          id: t.id,
          user_id: t.user_id,
          title: t.title,
          completed: t.completed,
          priority: t.priority,
          category: t.category,
          due_date: t.due_date,
          created_at: t.created_at,
          updated_at: t.updated_at,
          deleted: t.deleted
        });
      });

      const localTasksMap = new Map<string, Task>();
      localTasks.forEach(t => localTasksMap.set(t.id, t));

      const mergedTasks: Task[] = [];
      const tasksToUpload: Task[] = [];

      // Combine all ids
      const allIds = new Set([...localTasksMap.keys(), ...cloudTasksMap.keys()]);

      allIds.forEach(id => {
        const local = localTasksMap.get(id);
        const cloud = cloudTasksMap.get(id);

        if (local && cloud) {
          // Both exist, run conflict resolution
          const localTime = new Date(local.updated_at).getTime();
          const cloudTime = new Date(cloud.updated_at).getTime();

          if (localTime > cloudTime) {
            // Local is newer
            mergedTasks.push(local);
            tasksToUpload.push(local);
          } else if (cloudTime > localTime) {
            // Cloud is newer
            mergedTasks.push(cloud);
            // Log the conflict resolution
            if (local.title !== cloud.title || local.completed !== cloud.completed || local.priority !== cloud.priority) {
              conflictsFound.push({
                id: Math.random().toString(36).substring(2, 9),
                taskTitle: cloud.title,
                localTime: local.updated_at,
                remoteTime: cloud.updated_at,
                resolvedTo: 'remote',
                resolvedAt: new Date().toISOString()
              });
            }
          } else {
            // Exact same timestamp
            mergedTasks.push(local);
          }
        } else if (local) {
          // Only exists locally
          mergedTasks.push(local);
          tasksToUpload.push(local);
        } else if (cloud) {
          // Only exists in cloud
          mergedTasks.push(cloud);
        }
      });

      // Write merged back to local database
      setLocalStorage(LOCAL_TASKS_KEY, mergedTasks);

      // Upload newer/new tasks to real Supabase
      if (tasksToUpload.length > 0) {
        const { error: upsertError } = await supabase
          .from('tasks')
          .upsert(tasksToUpload);
        if (upsertError) throw upsertError;
      }
    } else {
      // --- SIMULATED CLOUD SYNC ---
      const cloudTasks = getLocalStorage<Task[]>(SIMULATED_CLOUD_KEY, []);
      const cloudTasksMap = new Map<string, Task>();
      cloudTasks.forEach(t => cloudTasksMap.set(t.id, t));

      const localTasksMap = new Map<string, Task>();
      localTasks.forEach(t => localTasksMap.set(t.id, t));

      const mergedTasks: Task[] = [];
      const allIds = new Set([...localTasksMap.keys(), ...cloudTasksMap.keys()]);

      allIds.forEach(id => {
        const local = localTasksMap.get(id);
        const cloud = cloudTasksMap.get(id);

        if (local && cloud) {
          const localTime = new Date(local.updated_at).getTime();
          const cloudTime = new Date(cloud.updated_at).getTime();

          if (localTime > cloudTime) {
            // Local is newer (Local wins)
            mergedTasks.push(local);
          } else if (cloudTime > localTime) {
            // Cloud is newer (Cloud wins)
            mergedTasks.push(cloud);
            if (local.title !== cloud.title || local.completed !== cloud.completed || local.priority !== cloud.priority) {
              conflictsFound.push({
                id: Math.random().toString(36).substring(2, 9),
                taskTitle: cloud.title,
                localTime: local.updated_at,
                remoteTime: cloud.updated_at,
                resolvedTo: 'remote',
                resolvedAt: new Date().toISOString()
              });
            }
          } else {
            mergedTasks.push(local);
          }
        } else if (local) {
          mergedTasks.push(local);
        } else if (cloud) {
          mergedTasks.push(cloud);
        }
      });

      // Write back to both Local and Simulated Cloud (since we synced!)
      setLocalStorage(LOCAL_TASKS_KEY, mergedTasks);
      setLocalStorage(SIMULATED_CLOUD_KEY, mergedTasks);
    }

    if (conflictsFound.length > 0) {
      setLocalStorage(CONFLICT_LOG_KEY, [...conflictsFound, ...currentConflicts].slice(0, 50));
      notifyConflicts();
    }

    notifyTasks();
    notifySyncStatus('idle');
    setLastSyncError('');
    return true;
  } catch (err: any) {
    console.error('Sync failure:', err);
    const errMsg = err?.message || err?.details || String(err) || 'Unknown database sync error';
    setLastSyncError(errMsg);
    notifySyncStatus('error');
    return false;
  }
};

// CRUD Operations (Offline-first wrapper)
export const createTask = (title: string, priority: 'high' | 'medium' | 'low', category: string, dueDate: string = 'Today'): Task => {
  const localTasks = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
  
  const newTask: Task = {
    id: 'task-' + Math.random().toString(36).substring(2, 11),
    user_id: 'user-demo',
    title,
    completed: false,
    priority,
    category: category || 'General',
    due_date: dueDate || 'Today',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const updatedList = [newTask, ...localTasks];
  setLocalStorage(LOCAL_TASKS_KEY, updatedList);
  notifyTasks();

  // Try to sync instantly if online
  triggerSync();

  return newTask;
};

export const updateTask = (id: string, updates: Partial<Task>): void => {
  const localTasks = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
  
  const updatedList = localTasks.map(task => {
    if (task.id === id) {
      return {
        ...task,
        ...updates,
        updated_at: new Date().toISOString() // Always advance timestamp on edits for conflict resolution
      };
    }
    return task;
  });

  setLocalStorage(LOCAL_TASKS_KEY, updatedList);
  notifyTasks();

  // Try to sync instantly if online
  triggerSync();
};

export const deleteTask = (id: string): void => {
  const localTasks = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
  
  // To sync deletions in offline-first systems, we do a soft-delete (mark as deleted)
  const updatedList = localTasks.map(task => {
    if (task.id === id) {
      return {
        ...task,
        deleted: true,
        updated_at: new Date().toISOString()
      };
    }
    return task;
  });

  setLocalStorage(LOCAL_TASKS_KEY, updatedList);
  notifyTasks();

  // Try to sync instantly if online
  triggerSync();
};

// Help users trigger a mock remote change to simulate multi-device conflicts!
export const simulateRemoteConflict = (taskId: string, newTitle: string) => {
  const cloudTasks = getLocalStorage<Task[]>(SIMULATED_CLOUD_KEY, []);
  
  const updatedCloud = cloudTasks.map(t => {
    if (t.id === taskId) {
      return {
        ...t,
        title: newTitle,
        // Set updated_at to slightly newer than current time, so the cloud wins
        updated_at: new Date(Date.now() + 5000).toISOString()
      };
    }
    return t;
  });

  setLocalStorage(SIMULATED_CLOUD_KEY, updatedCloud);
};

export const simulateLocalEditOlder = (taskId: string, localTitle: string) => {
  const localTasks = getLocalStorage<Task[]>(LOCAL_TASKS_KEY, []);
  
  const updatedLocal = localTasks.map(t => {
    if (t.id === taskId) {
      return {
        ...t,
        title: localTitle,
        // Set local edit to be older than the remote edit (so local edit is overridden and merged)
        updated_at: new Date(Date.now() - 10000).toISOString()
      };
    }
    return t;
  });

  setLocalStorage(LOCAL_TASKS_KEY, updatedLocal);
  notifyTasks();
};

export const isSupabaseSetup = (): boolean => {
  return isRealSupabaseConfigured;
};
