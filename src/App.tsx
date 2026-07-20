import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, UserSession, SyncStatus } from './types';
import { 
  subscribeToTasks, 
  subscribeToSyncStatus, 
  triggerSync,
  getLocalTasks
} from './lib/supabase';

// Component Imports
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import SettingsPanel from './components/SettingsPanel';
import Dashboard from './components/Dashboard';
import FocusPortal from './components/FocusPortal';
import Analytics from './components/Analytics';

export default function App() {
  // Authentication Session
  const [session, setSession] = useState<UserSession>(() => {
    try {
      const stored = localStorage.getItem('lumina_session');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}
    return { user: null, isAuthenticated: false };
  });

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [tasks, setTasks] = useState<Task[]>([]);

  // Force dark mode class on html on load
  useEffect(() => {
    document.documentElement.classList.add('dark');
    
    // Subscribe to tasks and sync status from offline-first engine
    const unsubscribeTasks = subscribeToTasks((updatedTasks) => {
      setTasks(updatedTasks);
    });

    const unsubscribeSync = subscribeToSyncStatus((status) => {
      setSyncStatus(status);
    });

    // Initial sync on startup
    if (session.isAuthenticated) {
      triggerSync();
    }

    return () => {
      unsubscribeTasks();
      unsubscribeSync();
    };
  }, [session.isAuthenticated]);

  // Handle Login success
  const handleLoginSuccess = (email: string, fullName?: string) => {
    const newSession: UserSession = {
      user: {
        id: 'user-' + Math.random().toString(36).substring(2, 9),
        email,
        fullName: fullName || email.split('@')[0],
      },
      isAuthenticated: true,
    };
    setSession(newSession);
    localStorage.setItem('lumina_session', JSON.stringify(newSession));
    
    // Trigger sync once authenticated
    triggerSync();
  };

  // Handle Logout
  const handleLogout = () => {
    const cleared: UserSession = { user: null, isAuthenticated: false };
    setSession(cleared);
    localStorage.removeItem('lumina_session');
    setActiveTab('dashboard');
  };

  // Refresh tasks callback
  const refreshTasks = () => {
    setTasks(getLocalTasks());
  };

  // Render core views dynamically based on tabs
  const renderActiveView = () => {
    switch (activeTab) {
      case 'tasks':
        // Reuse Dashboard list layout but focused solely on tasks management
        return (
          <Dashboard 
            tasks={tasks} 
            onRefresh={refreshTasks} 
            syncStatus={syncStatus} 
          />
        );
      case 'focus':
        return <FocusPortal tasks={tasks} />;
      case 'analytics':
        return <Analytics tasks={tasks} />;
      case 'dashboard':
      default:
        return (
          <Dashboard 
            tasks={tasks} 
            onRefresh={refreshTasks} 
            syncStatus={syncStatus} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd]">
      <AnimatePresence mode="wait">
        {!session.isAuthenticated ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <Auth onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="relative"
          >
            {/* Top Navigation Bar */}
            <Navbar 
              syncStatus={syncStatus}
              userEmail={session.user?.email || 'mondalpiyush445@gmail.com'}
              userFullName={session.user?.fullName || 'Alex Rivera'}
              onLogout={handleLogout}
              onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onTriggerSync={triggerSync}
            />

            {/* Left Sidebar Menu */}
            <Sidebar 
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onLogout={handleLogout}
              onOpenSettings={() => setSettingsOpen(true)}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />

            {/* Slide-over global settings */}
            <SettingsPanel 
              isOpen={settingsOpen}
              onClose={() => setSettingsOpen(false)}
              syncStatus={syncStatus}
              onRefreshTasks={refreshTasks}
            />

            {/* Main scrollable body container */}
            <main className="relative z-10 pt-28 md:ml-64 px-4 sm:px-6 md:px-10 min-h-screen mesh-gradient">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  {renderActiveView()}
                </motion.div>
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
