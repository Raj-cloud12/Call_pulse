import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NotificationDropdown } from './NotificationDropdown';
import { Menu, Sun, Moon, Phone, Sparkles, Search } from 'lucide-react';

export const Navbar = ({ currentTab, setIsMobileOpen, onOpenQuickDialer }) => {
  const { user, isManager } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  const getPageTitle = (tab) => {
    switch (tab) {
      case 'dashboard': return isManager ? 'Executive Sales Intelligence Dashboard' : 'Sales Representative Dashboard';
      case 'leads': return isManager ? 'Enterprise Lead Management & Distribution' : 'My Assigned Leads';
      case 'pipeline': return 'Interactive Sales Pipeline Board';
      case 'calls': return isManager ? 'Live Call Activity & Records' : 'My Call History & AI Analysis';
      case 'followups': return 'Follow-up Schedule & Overdue Tracker';
      case 'performance': return isManager ? 'Sales Team Performance Leaderboard' : 'My Performance Analytics';
      case 'ai-insights': return 'AI Conversation Intelligence & Predictive Signals';
      case 'reports': return 'Sales Reporting & Export Engine';
      case 'settings': return 'System Settings & AI Configuration';
      default: return 'CallPulse AI';
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Left Side: Mobile Menu & Breadcrumbs */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white truncate">
              {getPageTitle(currentTab)}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
              CallPulse AI • {isManager ? 'Sales Operations' : 'Active Calling Workspace'}
            </p>
          </div>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Quick Call Button */}
          <button
            onClick={onOpenQuickDialer}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all cursor-pointer transform active:scale-95"
            title="Start simulated phone call"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start Call</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Notifications Dropdown */}
          <NotificationDropdown />
        </div>
      </div>
    </header>
  );
};
