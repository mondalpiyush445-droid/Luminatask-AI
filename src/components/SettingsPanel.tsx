import { useState, useEffect } from 'react';
import { 
  X, Sun, Moon, Wifi, WifiOff, RefreshCw, Database, 
  HelpCircle, History, Trash2, ArrowUpRight 
} from 'lucide-react';
import { SyncConflictLog, SyncStatus } from '../types';
import { 
  setManualOfflineOverride, 
  getManualOfflineOverride, 
  getConflictLogs, 
  clearConflictLogs,
  triggerSync,
  isSupabaseSetup,
  getLastSyncError
} from '../lib/supabase';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  syncStatus: SyncStatus;
  onRefreshTasks: () => void;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  syncStatus,
  onRefreshTasks
}: SettingsPanelProps) {
  const [darkMode, setDarkMode] = useState(true);
  const [offlineOverride, setOfflineOverride] = useState(false);
  const [conflictLogs, setConflictLogs] = useState<SyncConflictLog[]>([]);
  const [isSyncingLocal, setIsSyncingLocal] = useState(false);
  const [realSupabase, setRealSupabase] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  // Sync state on load
  useEffect(() => {
    setOfflineOverride(getManualOfflineOverride());
    setConflictLogs(getConflictLogs());
    setRealSupabase(isSupabaseSetup());
    setSyncError(getLastSyncError());

    // Sync theme on HTML element
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, [isOpen]);

  // Handle manual theme toggle
  const toggleTheme = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Handle manual offline toggle
  const toggleOfflineOverride = (val: boolean) => {
    setOfflineOverride(val);
    setManualOfflineOverride(val);
    if (!val) {
      // Reconnected! Run sync
      handleManualSync();
    }
    onRefreshTasks();
  };

  const handleManualSync = async () => {
    setIsSyncingLocal(true);
    await triggerSync();
    setConflictLogs(getConflictLogs());
    setSyncError(getLastSyncError());
    setIsSyncingLocal(false);
    onRefreshTasks();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(`CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'medium',
  category TEXT DEFAULT 'General',
  due_date TEXT DEFAULT 'Today',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted BOOLEAN DEFAULT FALSE
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access" ON tasks FOR ALL USING (true) WITH CHECK (true);`);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleClearLogs = () => {
    clearConflictLogs();
    setConflictLogs([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#060e20]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="relative z-50 w-full max-w-md h-full bg-[#131b2e] border-l border-white/10 shadow-2xl flex flex-col p-6 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center pb-5 border-b border-white/10 mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-[#c3c0ff]" />
              Global Settings
            </h2>
            <p className="text-xs text-[#c7c4d8]/70">LuminaTask Core Configuration</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-[#c7c4d8] hover:text-white hover:bg-white/5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sync Status Badge */}
        <div className="glass-card rounded-2xl p-4 mb-6 border border-white/5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[#c7c4d8] block">Connection State</span>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2.5 h-2.5 rounded-full ${offlineOverride ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
              <span className="text-sm font-bold text-white">
                {offlineOverride ? 'Offline-First Override Active' : 'Live / Reconnected'}
              </span>
            </div>
          </div>
          <button
            onClick={handleManualSync}
            disabled={offlineOverride || syncStatus === 'syncing' || isSyncingLocal}
            className={`p-3 rounded-xl bg-white/5 text-[#c3c0ff] hover:bg-white/10 hover:text-white transition-all cursor-pointer ${offlineOverride ? 'opacity-40 cursor-not-allowed' : ''}`}
            title="Force Sync Trigger"
          >
            <RefreshCw className={`w-4 h-4 ${(syncStatus === 'syncing' || isSyncingLocal) ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Active Sync Error Troubleshooting */}
        {syncError && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl mb-6 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Active Sync Issue Detected
            </div>
            <p className="text-[11px] text-rose-200/95 leading-relaxed font-mono bg-black/40 p-2.5 rounded-xl border border-white/5 break-words">
              {syncError}
            </p>
            
            {/* Intelligent diagnostic assistant */}
            <div className="p-3 bg-[#171e31] rounded-xl border border-white/5 space-y-2">
              <span className="text-[10px] font-bold text-[#c3c0ff] block uppercase tracking-wider">Diagnosis & Remedy</span>
              {syncError.toLowerCase().includes('tasks') || syncError.toLowerCase().includes('relation') ? (
                <div className="space-y-2">
                  <p className="text-[11px] text-[#c7c4d8]/90 leading-relaxed">
                    The <code className="text-white bg-white/10 px-1 py-0.5 rounded">tasks</code> table does not exist in your Supabase database. Execute this SQL query in your Supabase SQL Editor:
                  </p>
                  <div className="relative">
                    <pre className="text-[9px] font-mono p-2.5 bg-black/40 text-[#c7c4d8] rounded-lg overflow-x-auto max-h-36 select-all whitespace-pre-wrap">
{`CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  priority TEXT DEFAULT 'medium',
  category TEXT DEFAULT 'General',
  due_date TEXT DEFAULT 'Today',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  deleted BOOLEAN DEFAULT FALSE
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access" ON tasks FOR ALL USING (true) WITH CHECK (true);`}
                    </pre>
                    <button
                      onClick={handleCopySql}
                      className="absolute top-2 right-2 px-2 py-1 text-[9px] font-bold bg-white/15 text-white hover:bg-white/25 rounded border border-white/15 transition-all cursor-pointer"
                    >
                      {copiedSql ? 'Copied!' : 'Copy SQL'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#c7c4d8]/90 leading-relaxed font-sans">
                  Please verify that your Supabase credentials are valid in your workspace's environment configuration. You can toggle **Offline-First Mode** below to run with simulated cloud sync until resolved.
                </p>
              )}
            </div>
          </div>
        )}

        <div className="space-y-6 flex-1">
          {/* Preferences Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#c3c0ff] uppercase tracking-wider">Interface Options</h3>
            
            {/* Dark Mode Toggle */}
            <div className="flex justify-between items-center p-3.5 bg-[#060e20]/40 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                {darkMode ? <Moon className="w-5 h-5 text-[#c3c0ff]" /> : <Sun className="w-5 h-5 text-amber-400" />}
                <div>
                  <span className="text-xs font-bold text-white block">Dark Interface Toggle</span>
                  <span className="text-[10px] text-[#c7c4d8]/60">Customize app theme modes</span>
                </div>
              </div>
              <button 
                onClick={toggleTheme}
                className="w-12 h-6 rounded-full bg-white/10 p-0.5 transition-all relative cursor-pointer"
              >
                <div className={`w-5 h-5 rounded-full bg-[#c3c0ff] shadow-md transition-all ${darkMode ? 'translate-x-6 bg-[#4f46e5]' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Offline-First Simulate Toggle */}
            <div className="flex justify-between items-center p-3.5 bg-[#060e20]/40 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                {offlineOverride ? <WifiOff className="w-5 h-5 text-amber-400" /> : <Wifi className="w-5 h-5 text-[#4edea3]" />}
                <div>
                  <span className="text-xs font-bold text-white block">Offline-First Mode</span>
                  <span className="text-[10px] text-[#c7c4d8]/60">Allow local edits without internet</span>
                </div>
              </div>
              <button 
                onClick={() => toggleOfflineOverride(!offlineOverride)}
                className="w-12 h-6 rounded-full bg-white/10 p-0.5 transition-all relative cursor-pointer"
              >
                <div className={`w-5 h-5 rounded-full bg-[#c3c0ff] shadow-md transition-all ${offlineOverride ? 'translate-x-6 bg-amber-500' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Database Setup Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#c3c0ff] uppercase tracking-wider">Database Status</h3>
            <div className="p-4 bg-[#060e20]/40 rounded-2xl border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#4edea3]" />
                  Supabase Backend
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${realSupabase ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                  {realSupabase ? 'Connected' : 'Local Sandbox'}
                </span>
              </div>
              <p className="text-[11px] text-[#c7c4d8]/80 leading-relaxed">
                {realSupabase 
                  ? 'Your workspace is connected to a production-grade live Supabase PostgreSQL database. Real-time changes are synchronizing securely.'
                  : 'Currently running in a high-fidelity local sandbox with local offline database. To connect your real Supabase, edit `.env.example` variables in the project files.'}
              </p>
              {!realSupabase && (
                <div className="text-[10px] bg-white/5 p-2.5 rounded-xl border border-white/5 font-mono text-[#c7c4d8]/85 space-y-1">
                  <div>VITE_SUPABASE_URL=...</div>
                  <div>VITE_SUPABASE_ANON_KEY=...</div>
                </div>
              )}
            </div>
          </div>

          {/* Conflict Resolution & Automatic Merging Logs */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-[#c3c0ff] uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4" />
                Conflict Resolution Log
              </h3>
              {conflictLogs.length > 0 && (
                <button 
                  onClick={handleClearLogs}
                  className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Logs
                </button>
              )}
            </div>

            <div className="p-4 bg-[#060e20]/20 rounded-2xl border border-white/5 min-h-[120px] max-h-[220px] overflow-y-auto space-y-3">
              {conflictLogs.length === 0 ? (
                <div className="h-24 flex flex-col items-center justify-center text-center text-xs text-[#c7c4d8]/40">
                  <HelpCircle className="w-8 h-8 opacity-20 mb-2" />
                  <p>No conflicts detected yet.</p>
                  <p className="text-[10px] mt-1 text-[#c7c4d8]/30">Timestamp-based auto merging will log here</p>
                </div>
              ) : (
                conflictLogs.map(log => (
                  <div key={log.id} className="text-xs p-2.5 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                    <div className="flex justify-between items-center font-bold text-white">
                      <span className="truncate">{log.taskTitle}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">
                        Resolved {log.resolvedTo}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#c7c4d8]/75 leading-relaxed">
                      Conflict handled automatically via timestamp audit.
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[9px] text-[#c7c4d8]/50 pt-1 font-mono border-t border-white/5">
                      <div>Local: {new Date(log.localTime).toLocaleTimeString()}</div>
                      <div>Cloud: {new Date(log.remoteTime).toLocaleTimeString()}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <p className="text-[10px] text-[#c7c4d8]/60 leading-relaxed italic">
              * LuminaTask resolves conflicts with absolute precision. If entries are modified on multiple offline terminals simultaneously, the entry with the latest updated timestamp automatically overwrites older inputs to keep records unified.
            </p>
          </div>
        </div>

        {/* Close Button Footer */}
        <div className="pt-4 border-t border-white/10 mt-6">
          <button 
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#c3c0ff]/10 text-white font-bold text-xs hover:bg-[#c3c0ff]/15 transition-all cursor-pointer text-center"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
