import { CheckCircle, Timer, BarChart2, HelpCircle, LogOut, Settings } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onLogout,
  onOpenSettings,
  mobileOpen = false,
  onCloseMobile
}: SidebarProps) {
  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: CheckCircle },
    { id: 'tasks', label: 'Tasks List', icon: CheckCircle },
    { id: 'focus', label: 'Focus Timer', icon: Timer },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 }
  ];

  const handleLinkClick = (id: string) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col p-6 w-64 bg-[#060e20]/40 backdrop-blur-3xl border-r border-white/10 shadow-2xl pt-24">
      {/* My Space Header */}
      <div className="mb-8 px-2">
        <h2 className="text-xl font-extrabold text-[#6ffbbe] tracking-tight">My Space</h2>
        <p className="text-xs text-[#c7c4d8]/70 font-medium">Deep Work Mode</p>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 flex flex-col gap-2">
        {links.map(link => {
          const Icon = link.icon;
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`flex items-center gap-3 rounded-xl p-3 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#00a572] text-[#002113] shadow-[inset_2px_2px_4px_rgba(0,0,0,0.3)] border border-[#6ffbbe]/10'
                  : 'text-[#c7c4d8] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="mt-auto border-t border-white/5 pt-4 flex flex-col gap-2">
        <button
          onClick={() => alert('LuminaTask Support Portal: How can we help you today?')}
          className="flex items-center gap-3 text-xs font-semibold text-[#c7c4d8] p-3 hover:bg-white/5 rounded-xl transition-all cursor-pointer text-left w-full"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Help</span>
        </button>
        <button
          onClick={onOpenSettings}
          className="flex items-center gap-3 text-xs font-semibold text-[#c7c4d8] p-3 hover:bg-white/5 rounded-xl transition-all cursor-pointer text-left w-full"
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 text-xs font-semibold text-[#c7c4d8] p-3 hover:bg-white/5 rounded-xl transition-all cursor-pointer text-left w-full"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Persistent) */}
      <aside className="fixed left-0 top-0 h-full z-30 hidden md:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-[#060e20]/60 backdrop-blur-sm transition-opacity" 
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <aside className="relative z-50 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
