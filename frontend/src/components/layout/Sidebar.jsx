import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  PhoneCall,
  CalendarClock,
  Award,
  Sparkles,
  BarChart3,
  Settings,
  LogOut,
  Headphones,
  Flame
} from 'lucide-react';

export const Sidebar = ({ currentTab, setCurrentTab, isMobileOpen, setIsMobileOpen, onOpenQuickDialer }) => {
  const { user, isManager, logout } = useAuth();

  const managerNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'Lead Management', icon: Users, badge: '55+' },
    { id: 'pipeline', label: 'Sales Pipeline', icon: KanbanSquare },
    { id: 'calls', label: 'Call Activity', icon: PhoneCall },
    { id: 'followups', label: 'Follow-ups', icon: CalendarClock },
    { id: 'performance', label: 'Rep Performance', icon: Award },
    { id: 'ai-insights', label: 'AI Intelligence', icon: Sparkles, highlight: true },
    { id: 'reports', label: 'Analytics Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings & Config', icon: Settings },
  ];

  const salespersonNav = [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'leads', label: 'My Leads', icon: Users },
    { id: 'pipeline', label: 'Pipeline Board', icon: KanbanSquare },
    { id: 'calls', label: 'Call History', icon: PhoneCall },
    { id: 'followups', label: 'Follow-ups', icon: CalendarClock },
    { id: 'ai-insights', label: 'AI Insights', icon: Sparkles, highlight: true },
    { id: 'performance', label: 'My Performance', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const navItems = isManager ? managerNav : salespersonNav;

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-slate-900/95 dark:bg-slate-950/95 border-r border-slate-800 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                CallPulse <span className="text-blue-400 text-xs px-1.5 py-0.5 rounded bg-blue-500/20 border border-blue-500/30">AI</span>
              </h1>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-medium">
                Sales Intelligence OS
              </p>
            </div>
          </div>
        </div>

        {/* Quick Launch Call Simulator CTA for Reps */}
        {!isManager && (
          <div className="px-4 pt-4">
            <button
              onClick={() => {
                if (onOpenQuickDialer) onOpenQuickDialer();
                if (setIsMobileOpen) setIsMobileOpen(false);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20 hover:opacity-95 transition-all transform active:scale-98 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4 animate-bounce" />
              <span>Launch Smart Dialer</span>
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-300">
            {isManager ? 'Manager Command Center' : 'Sales Representative'}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (setIsMobileOpen) setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-purple-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {item.badge}
                  </span>
                )}
                {item.highlight && !isActive && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* User Card & Logout */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center space-x-2.5 min-w-0">
              <img
                src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'User'}`}
                alt={user?.name}
                className="w-8 h-8 rounded-full bg-slate-700 object-cover border border-slate-600 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{user?.name || 'Sales User'}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || 'sales@callpulse.ai'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
