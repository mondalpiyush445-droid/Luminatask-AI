import { Cloud, CloudLightning, CloudOff, RefreshCw, Bell, Calendar as CalendarIcon, Menu } from 'lucide-react';
import { SyncStatus } from '../types';

interface NavbarProps {
  syncStatus: SyncStatus;
  userEmail: string;
  userFullName: string;
  onLogout: () => void;
  onToggleMobileSidebar: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onTriggerSync: () => void;
}

export default function Navbar({
  syncStatus,
  userEmail,
  userFullName,
  onLogout,
  onToggleMobileSidebar,
  activeTab,
  setActiveTab,
  onTriggerSync
}: NavbarProps) {

  // Visual status indicators
  const getSyncIndicator = () => {
    switch (syncStatus) {
      case 'syncing':
        return (
          <button 
            onClick={onTriggerSync}
            title="Syncing data... Click to refresh"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-semibold hover:bg-blue-500/20 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
            <span className="hidden sm:inline">Syncing...</span>
          </button>
        );
      case 'offline':
        return (
          <button 
            onClick={onTriggerSync}
            title="Offline Mode. Click to reconnect and sync"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 transition-all cursor-pointer"
          >
            <CloudOff className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="hidden sm:inline">Local Mode</span>
          </button>
        );
      case 'error':
        return (
          <button 
            onClick={onTriggerSync}
            title="Sync Error. Click to try again"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition-all cursor-pointer"
          >
            <CloudLightning className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Sync Error</span>
          </button>
        );
      case 'idle':
      default:
        return (
          <button 
            onClick={onTriggerSync}
            title="Data Synced successfully. Click to manual sync"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-all cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">Synced</span>
          </button>
        );
    }
  };

  return (
    <header className="fixed top-0 left-0 w-full h-20 z-40 flex justify-between items-center px-6 md:px-10 bg-[#0b1326]/65 backdrop-blur-3xl border-b border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
      {/* Left side: Hamburger (mobile) + Brand */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 text-[#c7c4d8] hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black text-[#e2dfff] drop-shadow-[0_0_8px_rgba(195,192,255,0.4)] tracking-wide">
            LuminaTask
          </span>
        </div>
      </div>

      {/* Middle/Right: Navigation Tabs (Desktop) + Sync Indicator + Tools */}
      <div className="flex items-center gap-4 md:gap-6">
        <nav className="hidden md:flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/5">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'dashboard' ? 'bg-[#c3c0ff]/15 text-[#e2dfff] border border-white/10' : 'text-[#c7c4d8] hover:text-white'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'tasks' ? 'bg-[#c3c0ff]/15 text-[#e2dfff] border border-white/10' : 'text-[#c7c4d8] hover:text-white'}`}
          >
            Active Tasks
          </button>
          <button 
            onClick={() => setActiveTab('focus')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'focus' ? 'bg-[#c3c0ff]/15 text-[#e2dfff] border border-white/10' : 'text-[#c7c4d8] hover:text-white'}`}
          >
            Focus Portal
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${activeTab === 'analytics' ? 'bg-[#c3c0ff]/15 text-[#e2dfff] border border-white/10' : 'text-[#c7c4d8] hover:text-white'}`}
          >
            Analytics
          </button>
        </nav>

        {/* Sync Status Button in Navigation Bar */}
        {getSyncIndicator()}

        {/* Notification, Calendar and Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button 
            onClick={() => alert('No new notifications.')}
            className="p-2 text-[#c3c0ff] hover:text-white hover:bg-white/5 rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Bell className="w-5 h-5" />
          </button>
          <button 
            onClick={() => alert(`Today is ${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`)}
            className="p-2 text-[#c3c0ff] hover:text-white hover:bg-white/5 rounded-full transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <CalendarIcon className="w-5 h-5" />
          </button>
          
          {/* User profile with dropdown mock */}
          <div className="relative group pl-1">
            <div 
              className="w-10 h-10 rounded-full border border-white/20 overflow-hidden shadow-lg hover:border-[#c3c0ff]/50 transition-colors cursor-pointer"
              title={`${userFullName} (${userEmail})`}
            >
              <img 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
                alt="Profile" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMkNTDiwHQTs4LWJarErlY1DFd6y6kRu5wMEihqZzEnhMXDi0lmGgzGtuHi6C7h4BSB-qlrbKCNruj2Jf8ak8MesRX2Sf8ESNoGIiSRiqainHe53wCSqqdJxZ21eQJvTN4Th77Io8JQomi3_zQwcgF1tq_cVZmqiKggcSduBMPq4EENmnTi1iMgfyx9AM3hz3CExrb4jBcEmn82EHIFev9AESqnXWdD8ThXzoJ5SegbyciVPKTwqRMi_XBFlFbp-G74jBcHlIp6WsW"
              />
            </div>
            
            {/* Popover hover dropdown */}
            <div className="absolute right-0 top-12 w-52 glass-card rounded-2xl p-2 opacity-0 scale-95 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto transition-all duration-200 shadow-2xl z-50">
              <div className="px-3 py-2 border-b border-white/10 mb-1">
                <span className="block text-[10px] font-bold text-[#c7c4d8]/60 uppercase">Signed In As</span>
                <span className="block text-xs font-semibold text-[#c3c0ff] truncate">{userFullName}</span>
                <span className="block text-[10px] text-[#c7c4d8] truncate">{userEmail}</span>
              </div>
              <button 
                onClick={onLogout}
                className="w-full text-left flex items-center gap-2 p-2 hover:bg-rose-500/10 text-rose-400 rounded-xl transition-all text-xs font-medium cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
