export interface Task {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
  due_date: string;
  created_at: string;
  updated_at: string;
  deleted?: boolean;
}

export interface SyncConflictLog {
  id: string;
  taskTitle: string;
  localTime: string;
  remoteTime: string;
  resolvedTo: 'local' | 'remote';
  resolvedAt: string;
}

export interface UserSession {
  user: {
    id: string;
    email: string;
    fullName?: string;
  } | null;
  isAuthenticated: boolean;
}

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error';
